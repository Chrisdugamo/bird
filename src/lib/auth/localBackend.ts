import type { AuthBackend, OAuthProfile, Role, SignUpInput, User } from "./types";
import { AuthError } from "./types";

// ---------------------------------------------------------------------------
// Local-first auth backend. Persists to localStorage. Passwords are salted +
// SHA-256 hashed via Web Crypto (not production-grade KDF, but never stores
// plaintext). Designed to be replaced by a Supabase/Node adapter later.
// ---------------------------------------------------------------------------

const USERS_KEY = "bird.users.v1";
const SESSION_KEY = "bird.session.v1";

interface StoredUser extends User {
  passwordHash?: string;
  salt?: string;
}

function loadUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}
function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function setSession(userId: string | null) {
  if (userId) localStorage.setItem(SESSION_KEY, userId);
  else localStorage.removeItem(SESSION_KEY);
}

function strip(u: StoredUser): User {
  const { passwordHash, salt, ...pub } = u;
  return pub;
}

function uid() {
  return "usr_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

async function hash(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}::${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomSalt() {
  const a = new Uint8Array(16);
  crypto.getRandomValues(a);
  return [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function hue(seed: string) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 360;
  return h;
}

function newDriverProfile() {
  return {
    subscriptionActive: false,
    rating: 5.0,
    trips: 0,
    car: "Mazda 3",
    color: "Blanco Perla",
    plate: "M204-BRD",
  };
}

const normalizeEmail = (e: string) => e.trim().toLowerCase();

export const localBackend: AuthBackend = {
  async getSession() {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    const u = loadUsers().find((x) => x.id === id);
    return u ? strip(u) : null;
  },

  async signUp({ name, email, password, role }: SignUpInput) {
    const e = normalizeEmail(email);
    if (!name.trim()) throw new AuthError("Ingresa tu nombre.");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) throw new AuthError("Email no válido.");
    if (password.length < 6) throw new AuthError("La contraseña debe tener al menos 6 caracteres.");

    const users = loadUsers();
    if (users.some((u) => u.email === e)) throw new AuthError("Ya existe una cuenta con ese email.");

    const salt = randomSalt();
    const user: StoredUser = {
      id: uid(),
      name: name.trim(),
      email: e,
      provider: "password",
      role,
      avatarHue: hue(e),
      createdAt: Date.now(),
      driver: role === "driver" ? newDriverProfile() : undefined,
      passwordHash: await hash(password, salt),
      salt,
    };
    users.push(user);
    saveUsers(users);
    setSession(user.id);
    return strip(user);
  },

  async signIn(email: string, password: string) {
    const e = normalizeEmail(email);
    const users = loadUsers();
    const u = users.find((x) => x.email === e);
    if (!u || !u.salt || !u.passwordHash) throw new AuthError("No encontramos esa cuenta.");
    const h = await hash(password, u.salt);
    if (h !== u.passwordHash) throw new AuthError("Contraseña incorrecta.");
    setSession(u.id);
    return strip(u);
  },

  async signInWithGoogle(roleIfNew: Role = "rider", profile?: OAuthProfile) {
    // Real flow passes a verified `profile`; otherwise use a demo identity.
    const e = normalizeEmail(profile?.email ?? "usuario.google@gmail.com");
    const users = loadUsers();
    let u = users.find((x) => x.email === e);
    if (!u) {
      u = {
        id: uid(),
        name: profile?.name ?? "Usuario Google",
        email: e,
        provider: "google",
        role: roleIfNew,
        avatarHue: hue(e),
        avatarUrl: profile?.picture,
        createdAt: Date.now(),
        driver: roleIfNew === "driver" ? newDriverProfile() : undefined,
      };
      users.push(u);
      saveUsers(users);
    } else if (profile?.picture && u.avatarUrl !== profile.picture) {
      u.avatarUrl = profile.picture;
      saveUsers(users);
    }
    setSession(u.id);
    return strip(u);
  },

  async signOut() {
    setSession(null);
  },

  async updateUser(patch: Partial<User>) {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) throw new AuthError("No hay sesión activa.");
    const users = loadUsers();
    const i = users.findIndex((x) => x.id === id);
    if (i < 0) throw new AuthError("Sesión inválida.");
    users[i] = { ...users[i], ...patch, driver: { ...users[i].driver, ...patch.driver } as any };
    saveUsers(users);
    return strip(users[i]);
  },
};
