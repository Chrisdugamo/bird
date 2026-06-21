import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import MapView from "../components/MapView";
import Logo from "../components/Logo";
import AccountMenu from "../components/AccountMenu";
import BottomNav from "../components/BottomNav";
import { useApp } from "../lib/store";
import { SAVED_PLACES, SUGGESTED_DESTINATIONS } from "../lib/mockData";
import { spawnDrivers } from "../lib/mockData";
import { money } from "../lib/fare";
import { pointAlong } from "../lib/geo";
import { getRoute } from "../lib/routing";
import { getCurrentPosition, reverseGeocode } from "../lib/location";
import type { Place, LatLng } from "../lib/types";
import { useAuth } from "../lib/auth/AuthContext";
import { addTrip, getSavedPlaces, getPayments, SavedPlace } from "../lib/userData";
import PlaceSearch from "../components/PlaceSearch";

const sheet = {
  hidden: { y: 40, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] } },
  exit: { y: 40, opacity: 0, transition: { duration: 0.25 } },
};

export default function RiderApp() {
  const {
    pickup, dropoff, quotes, selectedClass, ride, nearbyDrivers, routeGeometry,
    setPickup, setDropoff, selectClass, requestRide, assignDriver, setRideStatus, resetRide, refreshNearby, setMyLocation, loadSuggestions,
  } = useApp();

  const { user } = useAuth();
  const [moverPos, setMoverPos] = useState<LatLng | null>(null);
  const [route, setRoute] = useState<LatLng[] | null>(null);
  const [locating, setLocating] = useState(false);
  const animRef = useRef<number | null>(null);
  const recordedRef = useRef<string | null>(null);

  // use the device's real location as the pickup; fall back to a saved place
  const locateMe = useCallback(async () => {
    setLocating(true);
    try {
      const coords = await getCurrentPosition();
      const place = await reverseGeocode(coords);
      setMyLocation(coords, place.countryCode); // bias search to your area/country
      setPickup({ label: place.label, address: place.address, coords });
      refreshNearby(coords); // drivers near where you actually are
      void loadSuggestions(coords); // local destination suggestions

    } catch {
      if (!useApp.getState().pickup) setPickup(SAVED_PLACES[0]);
    } finally {
      setLocating(false);
    }
  }, []); // eslint-disable-line

  useEffect(() => {
    if (!pickup) locateMe();
  }, []); // eslint-disable-line

  // record the trip once when it completes
  useEffect(() => {
    if (ride?.status === "completed" && user && recordedRef.current !== ride.id) {
      recordedRef.current = ride.id;
      addTrip(user.id, {
        role: "rider",
        date: Date.now(),
        pickup: ride.pickup.address,
        dropoff: ride.dropoff.address,
        amount: ride.quote.total,
        vehicle: ride.quote.label,
        counterpart: ride.driver?.name,
        distanceKm: ride.quote.distanceKm,
        status: "completed",
      });
    }
  }, [ride?.status]); // eslint-disable-line

  // ---- ride lifecycle simulation ----
  useEffect(() => {
    if (!ride) {
      setMoverPos(null);
      setRoute(null);
      return;
    }
    if (ride.status === "searching") {
      const t = setTimeout(() => {
        const d = spawnDrivers(ride.pickup.coords, 1)[0];
        assignDriver({ ...d, name: d.name });
      }, 2600);
      return () => clearTimeout(t);
    }
    let cancelled = false;
    if (ride.status === "accepted" && ride.driver) {
      // real road route from the driver's position to the pickup
      getRoute(ride.driver.coords, ride.pickup.coords).then((r) => {
        if (cancelled) return;
        setRoute(r.coords);
        animateAlong(r.coords, 5200, () => setRideStatus("arrived"));
      });
    }
    if (ride.status === "ongoing") {
      // reuse the real pickup→dropoff route already computed for the quote
      const apply = (coords: LatLng[]) => {
        if (cancelled) return;
        setRoute(coords);
        animateAlong(coords, 7000, () => setRideStatus("completed"));
      };
      if (routeGeometry && routeGeometry.length > 1) apply(routeGeometry);
      else getRoute(ride.pickup.coords, ride.dropoff.coords).then((r) => apply(r.coords));
    }
    return () => {
      cancelled = true;
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [ride?.status, ride?.driver?.id]); // eslint-disable-line

  function animateAlong(r: LatLng[], durationMs: number, onDone: () => void) {
    const start = performance.now();
    const step = (now: number) => {
      const f = Math.min(1, (now - start) / durationMs);
      setMoverPos(pointAlong(r, f));
      if (f < 1) {
        animRef.current = requestAnimationFrame(step);
      } else {
        onDone();
      }
    };
    animRef.current = requestAnimationFrame(step);
  }

  const phase = !ride ? (dropoff ? "quotes" : "where") : ride.status;

  return (
    <div className="relative h-screen w-full overflow-hidden bg-ink-900">
      {/* map */}
      <div className="absolute inset-0">
        <MapView
          pickup={pickup?.coords}
          dropoff={ride ? ride.dropoff.coords : dropoff?.coords}
          drivers={!ride ? nearbyDrivers.map((d) => ({ id: d.id, coords: d.coords })) : []}
          route={ride ? route : routeGeometry}
          mover={moverPos}
        />
      </div>

      {/* top bar */}
      <div className="absolute inset-x-0 top-0 z-[1100] flex items-center justify-between p-4">
        <Link to="/" className="glass flex h-11 w-11 items-center justify-center rounded-full">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </Link>
        <div className="glass rounded-full px-4 py-2"><Logo size="sm" /></div>
        <AccountMenu />
      </div>

      {/* locate-me button */}
      {!ride && (
        <button
          onClick={locateMe}
          disabled={locating}
          aria-label="Usar mi ubicación"
          className="glass absolute right-4 top-20 z-[1095] flex h-11 w-11 items-center justify-center rounded-full text-bird-300 transition active:scale-95"
        >
          {locating ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-bird-300/30 border-t-bird-300" />
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3.5" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
            </svg>
          )}
        </button>
      )}

      {/* floating bottom nav — only on the entry screen */}
      {phase === "where" && <BottomNav />}

      {/* bottom sheet */}
      <div className={`absolute inset-x-0 bottom-0 z-[1100] p-3 sm:p-4 ${phase === "where" ? "pb-28" : ""}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={phase}
            variants={sheet}
            initial="hidden"
            animate="show"
            exit="exit"
            className="glass-strong rounded-[2rem] p-5 shadow-card"
          >
            {phase === "where" && (
              <WhereTo
                pickup={pickup}
                onPickup={setPickup}
                onDropoff={setDropoff}
              />
            )}

            {phase === "quotes" && (
              <Quotes
                onBack={() => setDropoff(null)}
                onConfirm={requestRide}
              />
            )}

            {phase === "searching" && <Searching onCancel={resetRide} />}

            {(phase === "accepted" || phase === "arrived") && ride?.driver && (
              <DriverEnRoute
                arrived={phase === "arrived"}
                onStart={() => setRideStatus("ongoing")}
                onCancel={resetRide}
              />
            )}

            {phase === "ongoing" && <Ongoing />}

            {phase === "completed" && <Completed onClose={resetRide} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------------- sub-sheets ---------------- */

function WhereTo({
  pickup, onPickup, onDropoff,
}: {
  pickup: Place | null;
  onPickup: (p: Place) => void;
  onDropoff: (p: Place) => void;
}) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const suggestions = useApp((s) => s.suggestions);
  const [saved, setSaved] = useState<SavedPlace[]>([]);
  useEffect(() => {
    if (user) setSaved(getSavedPlaces(user.id));
  }, [user]);

  // dynamic local suggestions when available, else the static fallback
  const destinations = suggestions.length > 0 ? suggestions : SUGGESTED_DESTINATIONS;

  return (
    <div>
      <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/15" />
      <h2 className="font-display text-2xl font-bold text-white">¿A dónde vamos?</h2>

      <div className="mt-4 space-y-2.5">
        <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-4 py-3.5">
          <span className="h-2.5 w-2.5 rounded-full bg-bird-400 ring-4 ring-bird-400/15" />
          <div className="min-w-0 flex-1">
            <div className="text-[0.65rem] uppercase tracking-wider text-white/40">Origen</div>
            <div className="truncate text-sm text-white">{pickup?.address ?? "Tu ubicación"}</div>
          </div>
        </div>
        <PlaceSearch onSelect={onDropoff} autoFocus />
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium uppercase tracking-wider text-white/40">Guardados</span>
          <button onClick={() => navigate("/lugares")} className="text-xs font-medium text-bird-300 hover:underline">Editar</button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {saved.map((p) => (
            <button
              key={p.id}
              onClick={() => (p.icon === "home" ? onPickup(p) : onDropoff(p))}
              className="flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-white/80 transition hover:border-bird-500/40 hover:text-white"
            >
              <PlaceIcon label={p.label} />
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1 px-1 text-xs font-medium uppercase tracking-wider text-white/40">
          {suggestions.length > 0 ? "Cerca de ti" : "Sugerencias"}
        </div>
        {destinations.map((p) => (
          <button
            key={p.label}
            onClick={() => onDropoff(p)}
            className="flex w-full items-center gap-3 rounded-2xl px-2 py-3 text-left transition hover:bg-white/[0.04]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.05] text-white/60">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-5.7-7-11a7 7 0 1114 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
            </span>
            <div>
              <div className="text-sm text-white">{p.label}</div>
              <div className="text-xs text-white/40">{p.address}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function PlaceIcon({ label }: { label: string }) {
  const common = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2 } as const;
  if (label === "Casa") return <svg {...common}><path d="M3 11l9-8 9 8M5 10v10h14V10" strokeLinecap="round" strokeLinejoin="round"/></svg>;
  if (label === "Trabajo") return <svg {...common}><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>;
  return <svg {...common}><path d="M12 21s-7-5.7-7-11a7 7 0 1114 0c0 5.3-7 11-7 11z"/></svg>;
}

function Quotes({ onBack, onConfirm }: { onBack: () => void; onConfirm: () => void }) {
  const { quotes, selectedClass, selectClass, dropoff, routeLoading } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();
  const metrics = quotes[0];
  const pay = user ? getPayments(user.id).find((p) => p.isDefault) : undefined;
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <button onClick={onBack} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.05]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <div className="min-w-0 flex-1">
          <div className="text-[0.65rem] uppercase tracking-wider text-white/40">Destino</div>
          <div className="truncate font-display font-semibold text-white">{dropoff?.label}</div>
        </div>
        {metrics && (
          <div className="shrink-0 text-right">
            <div className="font-display text-sm font-bold text-white">{Math.round(metrics.durationMin)} min</div>
            <div className="text-[0.65rem] text-white/45">{metrics.distanceKm.toFixed(1)} km</div>
          </div>
        )}
      </div>

      {routeLoading && quotes.length === 0 && (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3">
              <div className="h-12 w-12 animate-pulse rounded-xl bg-white/[0.06]" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-24 animate-pulse rounded bg-white/[0.06]" />
                <div className="h-2.5 w-32 animate-pulse rounded bg-white/[0.04]" />
              </div>
              <div className="h-4 w-12 animate-pulse rounded bg-white/[0.06]" />
            </div>
          ))}
          <p className="pt-1 text-center text-xs text-white/40">Calculando la mejor ruta…</p>
        </div>
      )}

      <div className="space-y-2">
        {quotes.map((q) => {
          const active = q.vehicleClass === selectedClass;
          return (
            <button
              key={q.vehicleClass}
              onClick={() => selectClass(q.vehicleClass)}
              className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                active
                  ? "border-bird-500/60 bg-bird-500/10 shadow-glow-sm"
                  : "border-white/8 bg-white/[0.02] hover:border-white/20"
              }`}
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${active ? "bg-bird-gradient" : "bg-white/[0.06]"}`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill={active ? "#05241b" : "#9fb0ab"}><path d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11h.5a1.5 1.5 0 011.5 1.5V17h-2v-1H5v1H3v-4.5A1.5 1.5 0 014.5 11H5zm2 5a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm10 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"/></svg>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-display font-semibold text-white">{q.label}</span>
                  <span className="text-xs text-white/40">· {q.seats} asientos</span>
                </div>
                <div className="text-xs text-white/45">{q.tagline} · {q.etaMin} min</div>
              </div>
              <div className="text-right">
                <div className="font-display font-bold text-white">{money(q.total)}</div>
                {q.surge > 1 && <div className="text-[0.6rem] text-bird-300">x{q.surge.toFixed(1)} demanda</div>}
              </div>
            </button>
          );
        })}
      </div>

      <button onClick={() => navigate("/app/pagos")} className="mt-4 flex w-full items-center justify-between rounded-2xl bg-white/[0.03] px-4 py-3 text-sm transition hover:bg-white/[0.06]">
        <span className="flex items-center gap-2 text-white/80">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
          {pay ? pay.label : "Efectivo"}
        </span>
        <span className="flex items-center gap-1 text-white/40">Cambiar
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </span>
      </button>

      <button onClick={onConfirm} disabled={quotes.length === 0} className="btn-primary mt-4 w-full">
        {quotes.length === 0
          ? "Calculando ruta…"
          : `Confirmar ${quotes.find((q) => q.vehicleClass === selectedClass)?.label ?? ""}`}
      </button>
    </div>
  );
}

function Searching({ onCancel }: { onCancel: () => void }) {
  return (
    <div className="py-2 text-center">
      <div className="relative mx-auto mb-5 h-24 w-24">
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-bird-400/40" />
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-bird-400/30" style={{ animationDelay: "0.8s" }} />
        <span className="absolute inset-0 animate-pulse-ring rounded-full bg-bird-400/20" style={{ animationDelay: "1.6s" }} />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-bird-gradient shadow-glow">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="#05241b"><path d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11h.5a1.5 1.5 0 011.5 1.5V17h-2v-1H5v1H3v-4.5A1.5 1.5 0 014.5 11H5z"/></svg>
          </div>
        </div>
      </div>
      <h2 className="font-display text-xl font-bold text-white">Buscando tu bird…</h2>
      <p className="mt-1 text-sm text-white/50">Conectando con conductores cercanos</p>
      <button onClick={onCancel} className="btn-ghost mt-5 w-full !py-3">Cancelar</button>
    </div>
  );
}

function DriverEnRoute({ arrived, onStart, onCancel }: { arrived: boolean; onStart: () => void; onCancel: () => void }) {
  const { ride } = useApp();
  const d = ride!.driver!;
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-bird-300">
            {arrived ? "Tu conductor llegó" : `Llega en ${d.etaMin} min`}
          </div>
          <div className="font-display text-lg font-bold text-white">
            {arrived ? "Comparte el código" : "En camino a tu origen"}
          </div>
        </div>
        <div className="rounded-2xl bg-white/[0.05] px-3 py-2 text-center">
          <div className="text-[0.6rem] uppercase text-white/40">PIN</div>
          <div className="font-display text-lg font-bold tracking-widest text-bird-300">{ride!.otp}</div>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] p-3">
        <div
          className="flex h-14 w-14 items-center justify-center rounded-full font-display text-xl font-bold text-ink-950"
          style={{ background: `linear-gradient(135deg, hsl(${d.avatarHue},70%,65%), hsl(${d.avatarHue + 40},70%,50%))` }}
        >
          {d.name.charAt(0)}
        </div>
        <div className="flex-1">
          <div className="font-display font-semibold text-white">{d.name}</div>
          <div className="flex items-center gap-1 text-xs text-white/50">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="#23d99a"><path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z"/></svg>
            {d.rating} · {d.trips} viajes
          </div>
        </div>
        <div className="text-right">
          <div className="font-display font-semibold text-white">{d.car}</div>
          <div className="text-xs text-white/50">{d.color} · {d.plate}</div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button className="btn-ghost !py-3 text-sm">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.9v3a2 2 0 01-2.2 2 19.8 19.8 0 01-8.6-3 19.5 19.5 0 01-6-6 19.8 19.8 0 01-3-8.6A2 2 0 014.1 2h3a2 2 0 012 1.7c.1.9.3 1.8.6 2.6a2 2 0 01-.5 2.1L8 9.5a16 16 0 006 6l1.1-1.1a2 2 0 012.1-.5c.8.3 1.7.5 2.6.6a2 2 0 011.7 2z"/></svg>
          Llamar
        </button>
        <button className="btn-ghost !py-3 text-sm">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
          Mensaje
        </button>
      </div>

      {arrived ? (
        <button onClick={onStart} className="btn-primary mt-3 w-full">Iniciar viaje</button>
      ) : (
        <button onClick={onCancel} className="mt-3 w-full text-center text-sm text-white/45 hover:text-white/70">
          Cancelar viaje
        </button>
      )}
    </div>
  );
}

function Ongoing() {
  const { ride } = useApp();
  return (
    <div>
      <div className="mb-1 flex items-center gap-2 text-bird-300">
        <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-bird-400 opacity-70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-bird-400" /></span>
        <span className="text-xs font-medium uppercase tracking-wider">En viaje</span>
      </div>
      <h2 className="font-display text-xl font-bold text-white">Rumbo a {ride!.dropoff.label}</h2>
      <p className="text-sm text-white/50">{ride!.dropoff.address}</p>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[
          [`${Math.round(ride!.quote.durationMin)} min`, "Tiempo"],
          [`${ride!.quote.distanceKm.toFixed(1)} km`, "Distancia"],
          [money(ride!.quote.total), "Tarifa"],
        ].map(([v, l]) => (
          <div key={l} className="rounded-2xl bg-white/[0.04] py-3">
            <div className="font-display font-bold text-white">{v}</div>
            <div className="text-[0.65rem] text-white/40">{l}</div>
          </div>
        ))}
      </div>

      <button className="btn-ghost mt-4 w-full !py-3 text-sm">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h16.9a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/></svg>
        Compartir viaje · Seguridad
      </button>
    </div>
  );
}

function Completed({ onClose }: { onClose: () => void }) {
  const { ride } = useApp();
  const [rating, setRating] = useState(0);
  return (
    <div className="text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
        className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-bird-gradient shadow-glow"
      >
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#05241b" strokeWidth="3"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </motion.div>
      <h2 className="font-display text-2xl font-bold text-white">¡Llegaste!</h2>
      <p className="text-sm text-white/50">Esperamos que hayas viajado libre.</p>

      <div className="mt-4 rounded-2xl bg-white/[0.04] p-4 text-left">
        <div className="flex items-center justify-between">
          <span className="text-white/60">Total del viaje</span>
          <span className="font-display text-xl font-bold text-white">{money(ride!.quote.total)}</span>
        </div>
        <div className="mt-1 text-xs text-bird-300">100% para tu conductor · bird no cobra comisión</div>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-sm text-white/60">Califica a {ride!.driver?.name}</p>
        <div className="flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setRating(n)} className="transition-transform hover:scale-110">
              <svg width="30" height="30" viewBox="0 0 24 24" fill={n <= rating ? "#23d99a" : "none"} stroke="#23d99a" strokeWidth="1.5"><path d="M12 2l3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1z"/></svg>
            </button>
          ))}
        </div>
      </div>

      <button onClick={onClose} className="btn-primary mt-5 w-full">Listo</button>
    </div>
  );
}
