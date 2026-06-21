import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import type { Role, SignUpInput, User } from "./types";
import { localBackend } from "./localBackend";
import { isGoogleConfigured, signInWithGoogleGIS } from "./google";

// Swap this single line for a Supabase/Node adapter later — nothing else changes.
const backend = localBackend;

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signUp: (input: SignUpInput) => Promise<User>;
  signIn: (email: string, password: string) => Promise<User>;
  signInWithGoogle: (roleIfNew?: Role) => Promise<User>;
  signOut: () => Promise<void>;
  updateUser: (patch: Partial<User>) => Promise<User>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    backend
      .getSession()
      .then(setUser)
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      async signUp(input) {
        const u = await backend.signUp(input);
        setUser(u);
        return u;
      },
      async signIn(email, password) {
        const u = await backend.signIn(email, password);
        setUser(u);
        return u;
      },
      async signInWithGoogle(roleIfNew) {
        // Real Google OAuth when a Client ID is configured; simulated otherwise.
        const profile = isGoogleConfigured() ? await signInWithGoogleGIS() : undefined;
        const u = await backend.signInWithGoogle(roleIfNew, profile);
        setUser(u);
        return u;
      },
      async signOut() {
        await backend.signOut();
        setUser(null);
      },
      async updateUser(patch) {
        const u = await backend.updateUser(patch);
        setUser(u);
        return u;
      },
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
