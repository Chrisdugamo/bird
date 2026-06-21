import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "../components/Logo";
import { DRIVER_SUBSCRIPTION_PRICE } from "../lib/store";
import { money } from "../lib/fare";
import { useAuth } from "../lib/auth/AuthContext";

const BENEFITS = [
  "0% de comisión en todos tus viajes, para siempre",
  "Te quedas con el 100% de cada tarifa",
  "Pagos directos a tu cuenta sin retenciones",
  "Panel de ganancias y métricas en tiempo real",
  "Soporte prioritario 24/7 para conductores",
  "Cancela cuando quieras, sin penalizaciones",
];

export default function DriverSubscribe() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const active = !!user?.driver?.subscriptionActive;
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(active);

  function pay() {
    setProcessing(true);
    setTimeout(async () => {
      const renews = Date.now() + 30 * 24 * 60 * 60 * 1000;
      await updateUser({
        role: "driver",
        driver: {
          subscriptionActive: true,
          subscriptionRenewsAt: renews,
          rating: user?.driver?.rating ?? 5.0,
          trips: user?.driver?.trips ?? 0,
          car: user?.driver?.car ?? "Mazda 3",
          color: user?.driver?.color ?? "Blanco Perla",
          plate: user?.driver?.plate ?? "M204-BRD",
        },
      });
      setProcessing(false);
      setDone(true);
    }, 1800);
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-950 text-white">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 rounded-full bg-bird-500/20 blur-[130px]" />

      <header className="relative z-10 mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <Link to="/conductor" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05]">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </Link>
        <Logo size="sm" />
        <div className="w-10" />
      </header>

      <main className="relative z-10 mx-auto max-w-md px-6 pb-16">
        <AnimatePresence mode="wait">
          {!done ? (
            <motion.div key="offer" exit={{ opacity: 0, y: -20 }}>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-bird-400">Membresía bird</span>
                <h1 className="mt-2 font-display text-4xl font-extrabold leading-tight">
                  Conduce sin <span className="text-gradient">comisiones</span>
                </h1>
                <p className="mt-3 text-white/55">
                  Una sola suscripción. Todo lo que generas es tuyo.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="glass-strong mt-8 overflow-hidden rounded-[2rem] p-7"
              >
                <div className="flex items-end justify-center gap-1">
                  <span className="mb-2 font-display text-2xl font-semibold text-white/70">$</span>
                  <span className="font-display text-7xl font-extrabold tracking-tight">{DRIVER_SUBSCRIPTION_PRICE}</span>
                  <span className="mb-2 text-white/50">/mes</span>
                </div>
                <div className="mt-1 text-center text-sm text-bird-300">Sin comisión por viaje · 0% siempre</div>

                <ul className="mt-7 space-y-3">
                  {BENEFITS.map((b, i) => (
                    <motion.li
                      key={b}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.2 + i * 0.06 }}
                      className="flex items-start gap-3 text-sm text-white/80"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-bird-500/20 text-bird-300">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </span>
                      {b}
                    </motion.li>
                  ))}
                </ul>

                <div className="mt-7 rounded-2xl bg-white/[0.04] p-4">
                  <div className="mb-3 text-xs font-medium uppercase tracking-wider text-white/40">Método de pago</div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-14 items-center justify-center rounded-lg bg-gradient-to-br from-bird-500 to-bird-700 text-xs font-bold text-ink-950">VISA</div>
                    <div className="flex-1">
                      <div className="text-sm text-white">•••• •••• •••• 4242</div>
                      <div className="text-xs text-white/40">Exp 09/28</div>
                    </div>
                    <span className="text-xs text-bird-300">Cambiar</span>
                  </div>
                </div>

                <button onClick={pay} disabled={processing} className="btn-primary mt-5 w-full">
                  {processing ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink-950/30 border-t-ink-950" />
                      Procesando…
                    </span>
                  ) : (
                    <>Activar por {money(DRIVER_SUBSCRIPTION_PRICE)}/mes</>
                  )}
                </button>
                <p className="mt-3 text-center text-xs text-white/35">
                  Pago seguro · Cancela cuando quieras
                </p>
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center pt-16 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 13 }}
                className="flex h-24 w-24 items-center justify-center rounded-full bg-bird-gradient shadow-glow"
              >
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#05241b" strokeWidth="3"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </motion.div>
              <h1 className="mt-6 font-display text-3xl font-extrabold">¡Membresía activa!</h1>
              <p className="mt-2 max-w-xs text-white/55">
                Ya puedes conectarte y empezar a ganar. Recuerda: el 100% de cada
                viaje es tuyo.
              </p>
              <button onClick={() => navigate("/conductor")} className="btn-primary mt-8 w-full">
                Ir a mi panel
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
