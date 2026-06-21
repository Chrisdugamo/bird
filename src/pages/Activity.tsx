import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import TabScreen from "../components/TabScreen";
import { useAuth } from "../lib/auth/AuthContext";
import { getTrips, TripRecord } from "../lib/userData";
import { money } from "../lib/fare";

function dateLabel(ts: number) {
  return new Date(ts).toLocaleDateString("es-CR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function Activity() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trips, setTrips] = useState<TripRecord[]>([]);

  useEffect(() => {
    if (user) setTrips(getTrips(user.id));
  }, [user]);

  return (
    <TabScreen title="Actividad">
      {trips.length === 0 ? (
        <div className="flex flex-col items-center py-24 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/[0.04]">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#52edb4" strokeWidth="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>
          </div>
          <h2 className="font-display text-lg font-semibold">Sin actividad todavía</h2>
          <p className="mt-1 max-w-xs text-sm text-white/45">Tus viajes aparecerán aquí.</p>
          <button onClick={() => navigate("/app")} className="btn-primary mt-6">Pedir un viaje</button>
        </div>
      ) : (
        <>
          <div className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">Recientes</div>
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
                  <div className="font-display font-bold text-white">{money(t.amount)}</div>
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center gap-2.5"><span className="h-2 w-2 shrink-0 rounded-full bg-bird-400" /><span className="truncate text-sm text-white/85">{t.pickup}</span></div>
                  <div className="flex items-center gap-2.5"><span className="h-2 w-2 shrink-0 rounded-full bg-white" /><span className="truncate text-sm text-white/85">{t.dropoff}</span></div>
                </div>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => navigate("/app")} className="btn-ghost flex-1 !py-2.5 text-sm">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 4v6h6M23 20v-6h-6"/><path d="M20.5 9A9 9 0 006 5.3L1 10m22 4l-5 4.7A9 9 0 013.5 15"/></svg>
                    Pedir de nuevo
                  </button>
                  {t.counterpart && <div className="flex items-center px-2 text-xs text-white/40">{t.counterpart}</div>}
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </TabScreen>
  );
}
