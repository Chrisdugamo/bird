import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../lib/auth/AuthContext";
import { getTrips, TripRecord } from "../lib/userData";
import { money } from "../lib/fare";

function dateLabel(ts: number) {
  return new Date(ts).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Trips() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trips, setTrips] = useState<TripRecord[]>([]);

  useEffect(() => {
    if (user) setTrips(getTrips(user.id));
  }, [user]);

  const total = trips.filter((t) => t.status === "completed").reduce((s, t) => s + t.amount, 0);

  return (
    <div className="relative min-h-screen bg-ink-950 text-white">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-bird-500/15 blur-[130px]" />

      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-white/5 bg-ink-950/80 px-5 py-4 backdrop-blur-xl">
        <button onClick={() => navigate(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] transition hover:bg-white/10">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <h1 className="font-display text-xl font-bold">Mis viajes</h1>
      </header>

      <main className="relative z-[1] mx-auto max-w-lg px-5 py-6">
        {trips.length > 0 && (
          <div className="mb-5 grid grid-cols-2 gap-3">
            <div className="glass rounded-2xl p-4">
              <div className="text-xs text-white/45">Viajes</div>
              <div className="font-display text-2xl font-bold">{trips.length}</div>
            </div>
            <div className="glass rounded-2xl p-4">
              <div className="text-xs text-white/45">Total</div>
              <div className="font-display text-2xl font-bold text-gradient">{money(total)}</div>
            </div>
          </div>
        )}

        {trips.length === 0 ? (
          <div className="flex flex-col items-center py-24 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04]">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#52edb4" strokeWidth="1.8"><path d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11h.5a1.5 1.5 0 011.5 1.5V17h-2v-1H5v1H3v-4.5A1.5 1.5 0 014.5 11H5z"/></svg>
            </div>
            <h2 className="font-display text-lg font-semibold">Aún no tienes viajes</h2>
            <p className="mt-1 max-w-xs text-sm text-white/45">Cuando completes un viaje aparecerá aquí tu historial.</p>
            <Link to="/app" className="btn-primary mt-6">Pedir un viaje</Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {trips.map((t, i) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.04, 0.3) }}
                className="glass rounded-2xl p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 text-xs text-white/45">
                    <span className={`rounded-full px-2 py-0.5 text-[0.65rem] font-medium ${t.role === "driver" ? "bg-bird-500/15 text-bird-300" : "bg-white/[0.06] text-white/60"}`}>
                      {t.role === "driver" ? "Conductor" : "Pasajero"}
                    </span>
                    {dateLabel(t.date)}
                  </div>
                  <div className="text-right">
                    <div className="font-display font-bold text-white">{money(t.amount)}</div>
                    {t.status === "cancelled" && <div className="text-[0.65rem] text-red-300">Cancelado</div>}
                  </div>
                </div>
                <div className="mt-3 space-y-1.5">
                  <Leg color="#23d99a" text={t.pickup} />
                  <Leg color="#ffffff" text={t.dropoff} />
                </div>
                {(t.counterpart || t.vehicle) && (
                  <div className="mt-3 border-t border-white/5 pt-2 text-xs text-white/40">
                    {t.counterpart}
                    {t.vehicle ? ` · ${t.vehicle}` : ""}
                    {t.distanceKm ? ` · ${t.distanceKm.toFixed(1)} km` : ""}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function Leg({ color, text }: { color: string; text: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />
      <span className="truncate text-sm text-white/85">{text}</span>
    </div>
  );
}
