import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import MapView from "../components/MapView";
import Logo from "../components/Logo";
import AccountMenu from "../components/AccountMenu";
import { useApp } from "../lib/store";
import { INCOMING_REQUESTS, spawnDrivers, CITY_CENTER } from "../lib/mockData";
import { money } from "../lib/fare";
import { useAuth } from "../lib/auth/AuthContext";
import { addTrip } from "../lib/userData";
import { getCurrentPosition } from "../lib/location";

type TripPhase = "idle" | "incoming" | "accepted" | "completed";

export default function DriverApp() {
  const { user } = useAuth();
  const {
    isOnline, setOnline, driver,
    earningsToday, tripsToday, addEarning, setDriverCoords,
  } = useApp();
  const subscriptionActive = !!user?.driver?.subscriptionActive;
  const driverRating = user?.driver?.rating ?? driver.rating;

  const [phase, setPhase] = useState<TripPhase>("idle");
  const [reqIndex, setReqIndex] = useState(0);
  const [cars, setCars] = useState(() => spawnDrivers(CITY_CENTER, 5));

  // center the driver map on the real device location
  useEffect(() => {
    getCurrentPosition()
      .then((coords) => {
        setDriverCoords(coords);
        setCars(spawnDrivers(coords, 5));
      })
      .catch(() => {});
  }, []); // eslint-disable-line

  const req = INCOMING_REQUESTS[reqIndex % INCOMING_REQUESTS.length];

  // when online & idle, surface an incoming request after a short delay
  useEffect(() => {
    if (isOnline && phase === "idle") {
      const t = setTimeout(() => setPhase("incoming"), 2200);
      return () => clearTimeout(t);
    }
  }, [isOnline, phase]);

  function accept() {
    setPhase("accepted");
    // simulate trip completion
    setTimeout(() => {
      addEarning(req.fare);
      if (user) {
        addTrip(user.id, {
          role: "driver",
          date: Date.now(),
          pickup: req.pickup,
          dropoff: req.dropoff,
          amount: req.fare,
          counterpart: req.rider,
          distanceKm: req.distanceKm,
          status: "completed",
        });
      }
      setPhase("completed");
    }, 4200);
  }

  function decline() {
    setReqIndex((i) => i + 1);
    setPhase("idle");
  }

  function nextRide() {
    setReqIndex((i) => i + 1);
    setPhase("idle");
  }

  // ---- subscription gate ----
  if (!subscriptionActive) {
    return <SubscriptionGate />;
  }

  return (
    <div className="relative h-screen w-full overflow-hidden bg-ink-900">
      <div className="absolute inset-0">
        <MapView
          drivers={isOnline ? cars.map((c) => ({ id: c.id, coords: c.coords })) : []}
          pickup={driver.coords}
        />
      </div>

      {/* top */}
      <div className="absolute inset-x-0 top-0 z-[1100] flex items-center justify-between p-4">
        <Link to="/" className="glass flex h-11 w-11 items-center justify-center rounded-full">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </Link>
        <div className="glass flex items-center gap-2 rounded-full px-4 py-2">
          <span className={`h-2 w-2 rounded-full ${isOnline ? "bg-bird-400" : "bg-white/30"}`} />
          <span className="text-sm font-medium text-white">{isOnline ? "En línea" : "Desconectado"}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="glass flex h-11 items-center gap-2 rounded-full px-4">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#23d99a"><path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z"/></svg>
            <span className="text-sm font-semibold text-white">{driverRating}</span>
          </div>
          <AccountMenu />
        </div>
      </div>

      {/* earnings pill (top center, below) */}
      <div className="absolute left-1/2 top-20 z-[1090] -translate-x-1/2">
        <motion.div
          key={earningsToday}
          initial={{ scale: 0.9, opacity: 0.6 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-strong rounded-2xl px-5 py-2 text-center shadow-glow-sm"
        >
          <div className="text-[0.6rem] uppercase tracking-wider text-white/40">Ganancias de hoy · 100% tuyo</div>
          <div className="font-display text-2xl font-extrabold text-gradient">{money(earningsToday)}</div>
        </motion.div>
      </div>

      {/* bottom sheet */}
      <div className="absolute inset-x-0 bottom-0 z-[1100] p-3 sm:p-4">
        <AnimatePresence mode="wait">
          {phase === "idle" && (
            <motion.div key="idle" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="glass-strong rounded-[2rem] p-5 shadow-card">
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  [money(earningsToday), "Hoy"],
                  [String(tripsToday), "Viajes"],
                  ["0%", "Comisión"],
                ].map(([v, l]) => (
                  <div key={l} className="rounded-2xl bg-white/[0.04] py-3">
                    <div className="font-display text-lg font-bold text-white">{v}</div>
                    <div className="text-[0.65rem] text-white/40">{l}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setOnline(!isOnline)}
                className={isOnline ? "btn-ghost mt-4 w-full" : "btn-primary mt-4 w-full"}
              >
                {isOnline ? "Desconectarme" : "Conectarme y recibir viajes"}
              </button>
              {isOnline && (
                <p className="mt-3 flex items-center justify-center gap-2 text-xs text-white/45">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-bird-400" />
                  Buscando solicitudes cercanas…
                </p>
              )}
            </motion.div>
          )}

          {phase === "incoming" && (
            <motion.div key="incoming" initial={{ y: 60, opacity: 0, scale: 0.96 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 60, opacity: 0 }} className="glass-strong rounded-[2rem] p-5 shadow-card ring-1 ring-bird-500/40">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-bird-500/15 px-3 py-1 text-xs font-semibold text-bird-300">Nueva solicitud</span>
                <CountdownBar onExpire={decline} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-display text-3xl font-extrabold text-gradient">{money(req.fare)}</div>
                  <div className="text-xs text-bird-300">100% para ti</div>
                </div>
                <div className="text-right text-sm">
                  <div className="text-white">{req.distanceKm} km</div>
                  <div className="text-white/45">~{Math.round(req.distanceKm * 2.5)} min</div>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <Leg color="#23d99a" label="Recoger" text={req.pickup} sub={`${req.etaMin} min de ti`} />
                <Leg color="#ffffff" label="Destino" text={req.dropoff} />
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white/[0.04] px-4 py-2.5 text-sm">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-xs font-bold">{req.rider.charAt(0)}</span>
                <span className="text-white/80">{req.rider}</span>
                <span className="ml-auto flex items-center gap-1 text-white/50">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#23d99a"><path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z"/></svg>
                  {req.rating}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button onClick={decline} className="btn-ghost !py-3.5">Rechazar</button>
                <button onClick={accept} className="btn-primary !py-3.5">Aceptar</button>
              </div>
            </motion.div>
          )}

          {phase === "accepted" && (
            <motion.div key="accepted" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="glass-strong rounded-[2rem] p-5 shadow-card">
              <div className="mb-2 flex items-center gap-2 text-bird-300">
                <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-bird-400 opacity-70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-bird-400" /></span>
                <span className="text-xs font-medium uppercase tracking-wider">Viaje en curso</span>
              </div>
              <h2 className="font-display text-xl font-bold text-white">Llevando a {req.rider}</h2>
              <div className="mt-3 space-y-2.5">
                <Leg color="#23d99a" label="Origen" text={req.pickup} />
                <Leg color="#ffffff" label="Destino" text={req.dropoff} />
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/[0.04] px-4 py-3">
                <span className="text-sm text-white/60">Ganarás</span>
                <span className="font-display text-xl font-bold text-gradient">{money(req.fare)}</span>
              </div>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 4.2, ease: "linear" }} className="h-full bg-bird-gradient" />
              </div>
            </motion.div>
          )}

          {phase === "completed" && (
            <motion.div key="completed" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} className="glass-strong rounded-[2rem] p-5 text-center shadow-card">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 13 }} className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-bird-gradient shadow-glow">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#05241b" strokeWidth="3"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </motion.div>
              <h2 className="font-display text-xl font-bold text-white">Viaje completado</h2>
              <div className="mt-2 font-display text-4xl font-extrabold text-gradient">+{money(req.fare)}</div>
              <p className="mt-1 text-sm text-bird-300">Depositado directo · sin comisión</p>
              <button onClick={nextRide} className="btn-primary mt-5 w-full">Buscar otro viaje</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Leg({ color, label, text, sub }: { color: string; label: string; text: string; sub?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-4 py-2.5">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color, boxShadow: `0 0 0 4px ${color}22` }} />
      <div className="min-w-0 flex-1">
        <div className="text-[0.6rem] uppercase tracking-wider text-white/40">{label}</div>
        <div className="truncate text-sm text-white">{text}</div>
      </div>
      {sub && <span className="text-xs text-white/45">{sub}</span>}
    </div>
  );
}

function CountdownBar({ onExpire }: { onExpire: () => void }) {
  return (
    <div className="relative h-1.5 w-24 overflow-hidden rounded-full bg-white/10">
      <motion.div
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: 12, ease: "linear" }}
        onAnimationComplete={onExpire}
        className="h-full bg-bird-gradient"
      />
    </div>
  );
}

function SubscriptionGate() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink-950 px-6 text-center text-white">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-bird-500/20 blur-[130px]" />
      <Link to="/" className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05]">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </Link>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 flex flex-col items-center">
        <Logo size="lg" showTagline />
        <div className="mt-10 max-w-sm">
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-bird-400">Modo conductor</span>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight">
            Activa tu membresía para empezar a ganar
          </h1>
          <p className="mt-3 text-white/55">
            Con la suscripción de <strong className="text-white">$130/mes</strong> te
            conectas, recibes viajes y te quedas con el <strong className="text-bird-300">100%</strong> de cada tarifa.
          </p>
        </div>
        <Link to="/conductor/suscripcion" className="btn-primary mt-8">
          Ver membresía · $130/mes
        </Link>
        <Link to="/app" className="mt-4 text-sm text-white/45 hover:text-white/70">
          Prefiero pedir un viaje
        </Link>
      </motion.div>
    </div>
  );
}
