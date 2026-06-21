import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import TabScreen from "../components/TabScreen";
import { useAuth } from "../lib/auth/AuthContext";

function Avatar({ url, initial, hue, size }: { url?: string; initial: string; hue: number; size: number }) {
  return url ? (
    <img src={url} alt="" referrerPolicy="no-referrer" className="rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span
      className="flex items-center justify-center rounded-full font-display font-bold text-ink-950"
      style={{ width: size, height: size, fontSize: size * 0.4, background: `linear-gradient(135deg, hsl(${hue},70%,65%), hsl(${hue + 40},70%,50%))` }}
    >
      {initial}
    </span>
  );
}

function Row({ icon, label, sub, onClick }: { icon: ReactNode; label: string; sub?: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="glass flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-left transition hover:bg-white/[0.06]">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-bird-500/10 text-bird-300">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
      </span>
      <div className="flex-1">
        <div className="font-display font-semibold text-white">{label}</div>
        {sub && <div className="text-xs text-white/45">{sub}</div>}
      </div>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5b6770" strokeWidth="2"><path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/></svg>
    </button>
  );
}

export default function Account() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;
  const initial = user.name.trim().charAt(0).toUpperCase() || "U";

  return (
    <TabScreen title="Cuenta">
      {/* profile header */}
      <button
        onClick={() => navigate("/app/cuenta/perfil")}
        className="glass mb-4 flex w-full items-center gap-4 rounded-3xl p-4 text-left transition hover:bg-white/[0.06]"
      >
        <Avatar url={user.avatarUrl} initial={initial} hue={user.avatarHue} size={64} />
        <div className="min-w-0 flex-1">
          <div className="font-display text-xl font-bold text-white">{user.name}</div>
          <div className="truncate text-sm text-white/50">{user.email}</div>
          <div className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-bird-300">
            Editar perfil
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
        </div>
      </button>

      <div className="space-y-2.5">
        <Row onClick={() => navigate("/app/pagos")} label="Métodos de pago" sub="Tarjetas y efectivo"
          icon={<><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></>} />
        <Row onClick={() => navigate("/app/actividad")} label="Tus viajes" sub="Historial de actividad"
          icon={<><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></>} />
        <Row onClick={() => navigate("/lugares")} label="Lugares guardados" sub="Casa, trabajo y favoritos"
          icon={<><path d="M12 21s-7-5.7-7-11a7 7 0 1114 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></>} />
        <Row onClick={() => navigate("/conductor")} label="Conducir con bird" sub="Gana con tu auto"
          icon={<><path d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11"/><path d="M3 16h18M6 16v2M18 16v2"/></>} />
      </div>

      <button
        onClick={async () => { await signOut(); navigate("/", { replace: true }); }}
        className="btn-ghost mt-5 w-full"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Cerrar sesión
      </button>

      <p className="mt-6 text-center text-xs text-white/25">bird · Muévete libre. Llega lejos.</p>
    </TabScreen>
  );
}
