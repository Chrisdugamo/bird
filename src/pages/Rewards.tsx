import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import TabScreen from "../components/TabScreen";
import { useAuth } from "../lib/auth/AuthContext";
import { getTrips } from "../lib/userData";

const PERKS = [
  { t: "Viaje gratis", d: "Junta 1.000 pts y canjéalos", pts: 1000, icon: <><path d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11"/><path d="M3 16h18M6 16v2M18 16v2"/></> },
  { t: "10% de descuento", d: "En tu próximo viaje", pts: 400, icon: <><path d="M9 9h.01M15 15h.01M16 8l-8 8"/><circle cx="12" cy="12" r="9"/></> },
  { t: "Prioridad bird", d: "Conductores más rápido", pts: 600, icon: <path d="M13 2L3 14h7l-1 8 10-12h-7z" strokeLinejoin="round" /> },
];

export default function Rewards() {
  const { user } = useAuth();
  const [points, setPoints] = useState(0);

  useEffect(() => {
    if (user) {
      // points = trips * 50 + a base, just to feel alive
      const trips = getTrips(user.id);
      setPoints(120 + trips.length * 80);
    }
  }, [user]);

  const tier = points >= 800 ? "Oro" : points >= 400 ? "Plata" : "Bronce";
  const next = points >= 800 ? 1500 : points >= 400 ? 800 : 400;
  const pct = Math.min(100, Math.round((points / next) * 100));

  return (
    <TabScreen title="Premios">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="glass-strong relative overflow-hidden rounded-3xl p-6">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-bird-500/20 blur-3xl" />
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-bird-400">Nivel {tier}</span>
          <span className="rounded-full bg-bird-500/15 px-3 py-1 text-xs font-medium text-bird-300">bird Rewards</span>
        </div>
        <div className="mt-3 font-display text-5xl font-extrabold text-gradient">{points}<span className="text-xl text-white/40"> pts</span></div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} className="h-full bg-bird-gradient" />
        </div>
        <div className="mt-2 text-xs text-white/45">{next - points} pts para tu siguiente recompensa</div>
      </motion.div>

      <div className="mt-6 mb-2 text-xs font-medium uppercase tracking-wider text-white/40">Canjea tus puntos</div>
      <div className="space-y-2.5">
        {PERKS.map((p) => {
          const can = points >= p.pts;
          return (
            <div key={p.t} className="glass flex items-center gap-4 rounded-2xl p-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-bird-500/10 text-bird-300">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{p.icon}</svg>
              </span>
              <div className="flex-1">
                <div className="font-display font-semibold text-white">{p.t}</div>
                <div className="text-xs text-white/45">{p.d}</div>
              </div>
              <button disabled={!can} className={can ? "btn-primary !px-4 !py-2 text-sm" : "rounded-xl bg-white/[0.05] px-4 py-2 text-sm text-white/40"}>
                {can ? "Canjear" : `${p.pts} pts`}
              </button>
            </div>
          );
        })}
      </div>

      <p className="mt-6 text-center text-xs text-white/25">Ganas puntos en cada viaje con bird.</p>
    </TabScreen>
  );
}
