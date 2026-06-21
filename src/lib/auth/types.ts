// Auth domain types + the swappable backend contract.
// Today: a localStorage implementation. Later: a Supabase/Node adapter
// that implements the SAME AuthBackend interface — UI never changes.

export type Role = "rider" | "driver";
export type AuthProvider = "password" | "google";

export interface DriverProfile {
  subscriptionActive: boolean;
  subscriptionRenewsAt?: number;
  rating: number;
  trips: number;
  car?: string;
  plate?: string;
  color?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  provider: AuthProvider;
  role: Role;
  phone?: string;
  avatarHue: number;
  avatarUrl?: string;
  createdAt: number;
  driver?: DriverProfile;
}

/** Verified profile returned by a real OAuth provider (Google). */
export interface OAuthProfile {
  email: string;
  name: string;
  sub: string;
  picture?: string;
}

export interface SignUpInput {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export interface AuthBackend {
  /** current signed-in user, or null */
  getSession(): Promise<User | null>;
  signUp(input: SignUpInput): Promise<User>;
  signIn(email: string, password: string): Promise<User>;
  /**
   * Sign in / sign up with Google. When `profile` is provided it came from a
   * real verified Google OAuth flow; otherwise the backend falls back to a
   * simulated demo identity (local dev without keys).
   */
  signInWithGoogle(roleIfNew?: Role, profile?: OAuthProfile): Promise<User>;
  signOut(): Promise<void>;
  updateUser(patch: Partial<User>): Promise<User>;
}

export class AuthError extends Error {}
