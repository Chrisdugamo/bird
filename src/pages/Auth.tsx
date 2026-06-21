import { useState, FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "../components/Logo";
import { useAuth } from "../lib/auth/AuthContext";
import type { Role } from "../lib/auth/types";
import { AuthError } from "../lib/auth/types";

type Mode = "login" | "register";

export default function Auth() {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("rider");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<null | "form" | "google">(null);

  function destFor(r: Role) {
    if (from) return from;
    return r === "driver" ? "/conductor" : "/app";
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy("form");
    try {
      if (mode === "register") {
        const u = await signUp({ name, email, password, role });
        navigate(destFor(u.role), { replace: true });
      } else {
        const u = await signIn(email, password);
        navigate(destFor(u.role), { replace: true });
      }
    } catch (err) {
      setError(err instanceof AuthError ? err.message : "Algo salió mal. Intenta de nuevo.");
    } finally {
      setBusy(null);
    }
  }

  async function google() {
    setError(null);
    setBusy("google");
    try {
      const u = await signInWithGoogle(role);
      navigate(destFor(u.role), { replace: true });
    } catch (err) {
      setError("No se pudo continuar con Google.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-5 py-10 text-white">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[32rem] w-[32rem] -translate-x-1/2 rounded-full bg-bird-500/20 blur-[140px]" />
      <div className="pointer-events-none absolute -bottom-40 right-0 h-[26rem] w-[26rem] rounded-full bg-bird-700/20 blur-[150px]" />

      <Link to="/" className="absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] transition hover:bg-white/10">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="mb-8 flex flex-col items-center text-center">
          <Logo size="lg" />
          <p className="mt-4 text-white/55">
            {mode === "login" ? "Bienvenido de vuelta" : "Crea tu cuenta y muévete libre"}
          </p>
        </div>

        <div className="glass-strong rounded-[2rem] p-7">
          {/* segmented control */}
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-white/[0.04] p-1">
            {(["login", "register"] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(null); }}
                className="relative rounded-xl py-2.5 text-sm font-medium transition"
              >
                {mode === m && (
                  <motion.span layoutId="authSeg" className="absolute inset-0 rounded-xl bg-bird-gradient" transition={{ type: "spring", stiffness: 320, damping: 30 }} />
                )}
                <span className={`relative ${mode === m ? "text-ink-950 font-semibold" : "text-white/60"}`}>
                  {m === "login" ? "Iniciar sesión" : "Registrarse"}
                </span>
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-3">
            <AnimatePresence initial={false}>
              {mode === "register" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3 overflow-hidden"
                >
                  <Field label="Nombre" value={name} onChange={setName} placeholder="Tu nombre" autoFocus />
                  <div>
                    <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-white/40">Quiero usar bird como</span>
                    <div className="grid grid-cols-2 gap-2">
                      {([["rider", "Pasajero", "Pedir viajes"], ["driver", "Conductor", "Ganar conduciendo"]] as const).map(([val, title, sub]) => (
                        <button
                          type="button"
                          key={val}
                          onClick={() => setRole(val)}
                          className={`rounded-2xl border px-3 py-3 text-left transition ${role === val ? "border-bird-500/60 bg-bird-500/10" : "border-white/10 bg-white/[0.02] hover:border-white/20"}`}
                        >
                          <div className="text-sm font-semibold text-white">{title}</div>
                          <div className="text-[0.7rem] text-white/45">{sub}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="tu@email.com" autoFocus={mode === "login"} />
            <Field label="Contraseña" type="password" value={password} onChange={setPassword} placeholder="••••••••" />

            {error && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {error}
              </motion.p>
            )}

            <button type="submit" disabled={busy !== null} className="btn-primary w-full">
              {busy === "form" ? (
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" />
              ) : mode === "login" ? "Iniciar sesión" : "Crear cuenta"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-xs text-white/30">
            <span className="h-px flex-1 bg-white/10" /> o <span className="h-px flex-1 bg-white/10" />
          </div>

          <button onClick={google} disabled={busy !== null} className="btn-ghost w-full !bg-white/[0.05]">
            {busy === "google" ? (
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
            ) : (
              <>
                <GoogleIcon />
                Continuar con Google
              </>
            )}
          </button>

          <p className="mt-5 text-center text-xs leading-relaxed text-white/35">
            Al continuar aceptas los Términos y la Política de Privacidad de bird.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function Field({
  label, value, onChange, type = "text", placeholder, autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-white/40">{label}</span>
      <input
        type={type}
        value={value}
        autoFocus={autoFocus}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5 text-sm text-white placeholder:text-white/30 transition focus:border-bird-500/50 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-bird-500/20"
      />
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.5 29.5 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.3-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.5 6.5 29.5 4.5 24 4.5c-7.7 0-14.3 4.4-17.7 10.2z"/>
      <path fill="#4CAF50" d="M24 43.5c5.4 0 10.3-2 13.9-5.3l-6.4-5.4C29.5 34.5 26.9 35.5 24 35.5c-5.3 0-9.7-3.1-11.3-7.5l-6.5 5C9.6 39.1 16.2 43.5 24 43.5z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.4l6.4 5.4C40.9 36.3 43.5 30.6 43.5 24c0-1.2-.1-2.3-.4-3.5z"/>
    </svg>
  );
}
