import { ReactNode, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../lib/auth/AuthContext";

function MenuLink({ to, label, icon, onNavigate }: { to: string; label: string; icon: ReactNode; onNavigate: () => void }) {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => { onNavigate(); navigate(to); }}
      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-white/80 transition hover:bg-white/[0.06]"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
      {label}
    </button>
  );
}

export default function AccountMenu() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  const initial = user.name.trim().charAt(0).toUpperCase() || "U";

  const Avatar = ({ size }: { size: number }) =>
    user.avatarUrl ? (
      <img
        src={user.avatarUrl}
        alt={user.name}
        referrerPolicy="no-referrer"
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    ) : (
      <span
        className="flex items-center justify-center rounded-full font-display font-bold text-ink-950"
        style={{
          width: size,
          height: size,
          fontSize: size * 0.42,
          background: `linear-gradient(135deg, hsl(${user.avatarHue},70%,65%), hsl(${user.avatarHue + 40},70%,50%))`,
        }}
      >
        {initial}
      </span>
    );

  async function logout() {
    await signOut();
    navigate("/", { replace: true });
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="glass flex h-11 w-11 items-center justify-center rounded-full"
        aria-label="Cuenta"
      >
        <Avatar size={32} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-[1190]" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="glass-strong absolute right-0 top-full z-[1200] mt-2 w-60 rounded-2xl p-2 shadow-card"
            >
              <div className="flex items-center gap-3 rounded-xl px-3 py-2.5">
                <Avatar size={36} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white">{user.name}</div>
                  <div className="truncate text-xs text-white/45">{user.email}</div>
                </div>
              </div>
              <div className="my-1 h-px bg-white/8" />
              <MenuLink to="/viajes" onNavigate={() => setOpen(false)} icon={<><path d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11"/><path d="M3 16h18M6 16v1a1 1 0 001 1h1a1 1 0 001-1v-1m6 0v1a1 1 0 001 1h1a1 1 0 001-1v-1"/></>} label="Mis viajes" />
              <MenuLink to="/lugares" onNavigate={() => setOpen(false)} icon={<><path d="M12 21s-7-5.7-7-11a7 7 0 1114 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></>} label="Lugares guardados" />
              <div className="my-1 h-px bg-white/8" />
              <div className="px-3 py-1.5 text-xs text-white/40">
                {user.role === "driver" ? "Cuenta conductor" : "Cuenta pasajero"}
                {user.driver?.subscriptionActive && (
                  <span className="ml-1 text-bird-300">· membresía activa</span>
                )}
              </div>
              <button
                onClick={logout}
                className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-white/80 transition hover:bg-white/[0.06]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Cerrar sesión
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
