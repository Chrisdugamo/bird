import { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Logo from "../components/Logo";
import BirdMark from "../components/BirdMark";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  }),
};

function Pillar({
  icon,
  title,
  desc,
  i,
}: {
  icon: ReactNode;
  title: string;
  desc: string;
  i: number;
}) {
  return (
    <motion.div
      variants={fadeUp}
      custom={i}
      className="glass rounded-3xl p-6 transition-transform duration-500 hover:-translate-y-1"
    >
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-bird-500/10 text-bird-300 ring-1 ring-bird-500/20">
        {icon}
      </div>
      <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-white/55">{desc}</p>
    </motion.div>
  );
}

export default function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-ink-950 text-white">
      {/* ambient glows */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-bird-500/20 blur-[140px]" />
      <div className="pointer-events-none absolute -right-40 top-1/3 h-[30rem] w-[30rem] rounded-full bg-bird-700/20 blur-[150px]" />

      {/* nav */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo size="md" />
        <nav className="hidden items-center gap-8 text-sm text-white/60 md:flex">
          <a href="#como" className="transition hover:text-white">Cómo funciona</a>
          <a href="#conductores" className="transition hover:text-white">Conductores</a>
          <a href="#valores" className="transition hover:text-white">Por qué bird</a>
        </nav>
        <Link to="/app" className="btn-ghost !py-2.5 !px-5 text-sm">
          Abrir app
        </Link>
      </header>

      {/* hero */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-10 md:grid-cols-2 md:pt-20">
        <div>
          <motion.div
            initial="hidden"
            animate="show"
            variants={fadeUp}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-bird-500/25 bg-bird-500/10 px-4 py-1.5 text-xs font-medium text-bird-200"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-bird-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-bird-400" />
            </span>
            Nuevo modelo · El conductor se queda con el 100%
          </motion.div>

          <motion.h1
            initial="hidden"
            animate="show"
            variants={fadeUp}
            custom={1}
            className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight md:text-6xl"
          >
            Muévete <span className="text-gradient">libre</span>.
            <br />
            Llega <span className="text-gradient">lejos</span>.
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="show"
            variants={fadeUp}
            custom={2}
            className="mt-6 max-w-md text-lg leading-relaxed text-white/60"
          >
            La plataforma de movilidad donde los conductores pagan una
            suscripción fija y se quedan con cada centavo de sus viajes. Sin
            comisiones. Sin límites.
          </motion.p>

          <motion.div
            initial="hidden"
            animate="show"
            variants={fadeUp}
            custom={3}
            className="mt-9 flex flex-col gap-3 sm:flex-row"
          >
            <Link to="/app" className="btn-primary">
              Pedir un viaje
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Link>
            <Link to="/conductor" className="btn-ghost">
              Conducir con bird
            </Link>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="show"
            variants={fadeUp}
            custom={4}
            className="mt-10 flex items-center gap-8"
          >
            {[
              { k: "0%", v: "Comisión por viaje" },
              { k: "$130", v: "Suscripción mensual" },
              { k: "100%", v: "Para el conductor" },
            ].map((s) => (
              <div key={s.v}>
                <div className="font-display text-2xl font-bold text-gradient">{s.k}</div>
                <div className="text-xs text-white/45">{s.v}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* floating brand visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative mx-auto flex h-[420px] w-full max-w-md items-center justify-center"
        >
          <div className="absolute inset-0 rounded-[3rem] border border-white/5 bg-gradient-to-b from-white/[0.04] to-transparent" />
          <div className="absolute h-64 w-64 rounded-full bg-bird-500/15 blur-3xl" />
          <motion.div
            animate={{ y: [0, -16, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            <BirdMark className="h-56 w-56 drop-shadow-[0_20px_60px_rgba(35,217,154,0.35)]" />
          </motion.div>
          {/* orbiting tags */}
          {[
            { t: "Libertad", c: "left-2 top-10" },
            { t: "Fuerza", c: "right-0 top-1/2" },
            { t: "Movimiento", c: "bottom-8 left-8" },
          ].map((tag, i) => (
            <motion.div
              key={tag.t}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 + i * 0.2 }}
              className={`absolute ${tag.c} glass rounded-full px-4 py-2 text-xs font-medium text-bird-200`}
            >
              {tag.t}
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* pillars */}
      <motion.section
        id="valores"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-100px" }}
        className="relative z-10 mx-auto max-w-6xl px-6 py-16"
      >
        <motion.h2 variants={fadeUp} className="mb-2 font-display text-3xl font-bold">
          Diseñado para representar
        </motion.h2>
        <motion.p variants={fadeUp} custom={1} className="mb-10 text-white/50">
          Movimiento, confianza y un servicio premium de transporte.
        </motion.p>
        <div className="grid gap-5 md:grid-cols-3">
          <Pillar
            i={0}
            title="Libertad"
            desc="Sin límites y sin comisiones. Eliges cuándo, cómo y a dónde. El control es tuyo."
            icon={<BirdMark className="h-6 w-6" />}
          />
          <Pillar
            i={1}
            title="Fuerza"
            desc="Seguridad y confianza en cada viaje. Conductores verificados y soporte 24/7."
            icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" strokeLinecap="round" strokeLinejoin="round"/></svg>}
          />
          <Pillar
            i={2}
            title="Movimiento"
            desc="Siempre hacia adelante. Tecnología rápida y eficiente que te lleva más lejos."
            icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 7l5 5-5 5M12 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round"/></svg>}
          />
        </div>
      </motion.section>

      {/* driver pitch */}
      <section id="conductores" className="relative z-10 mx-auto max-w-6xl px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="glass-strong relative overflow-hidden rounded-[2.5rem] p-8 md:p-12"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-bird-500/20 blur-3xl" />
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-bird-400">
                Para conductores
              </span>
              <h2 className="mt-3 font-display text-4xl font-bold leading-tight">
                Tu trabajo,
                <br /> tu dinero. <span className="text-gradient">Completo.</span>
              </h2>
              <p className="mt-5 max-w-md text-white/60">
                Olvídate de que te descuenten el 25% de cada viaje. Con bird pagas
                una suscripción de <strong className="text-white">$130/mes</strong> y
                el 100% de lo que generas es tuyo.
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Cero comisión por viaje, para siempre",
                  "Pagos directos a tu cuenta, sin retenciones",
                  "Panel con ganancias en tiempo real",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-sm text-white/75">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-bird-500/20 text-bird-300">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <Link to="/conductor/suscripcion" className="btn-primary mt-8">
                Activar suscripción
              </Link>
            </div>

            {/* mini earnings card */}
            <div className="glass rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white/50">Ganancias de hoy</span>
                <span className="rounded-full bg-bird-500/15 px-3 py-1 text-xs font-medium text-bird-300">
                  En línea
                </span>
              </div>
              <div className="mt-3 font-display text-5xl font-extrabold text-white">
                $284<span className="text-2xl text-white/40">.50</span>
              </div>
              <div className="mt-1 text-sm text-bird-300">100% para ti · 0% comisión</div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                {[
                  ["18", "Viajes"],
                  ["4.93", "Rating"],
                  ["6.2h", "En ruta"],
                ].map(([v, l]) => (
                  <div key={l} className="rounded-2xl bg-white/[0.03] py-3">
                    <div className="font-display text-lg font-bold text-white">{v}</div>
                    <div className="text-[0.65rem] text-white/40">{l}</div>
                  </div>
                ))}
              </div>
              <div className="mt-6 h-px w-full bg-white/5" />
              <div className="mt-4 flex items-center justify-between text-sm">
                <span className="text-white/50">Comparado con apps tradicionales</span>
                <span className="font-semibold text-bird-300">+$71/día</span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* footer */}
      <footer id="como" className="relative z-10 border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-10 text-center">
          <Logo size="sm" />
          <p className="text-sm text-white/40">
            Muévete libre. Llega lejos. · Prototipo · {new Date().getFullYear()}
          </p>
          <div className="flex gap-4 text-sm">
            <Link to="/app" className="text-bird-300 hover:underline">Soy pasajero</Link>
            <span className="text-white/20">·</span>
            <Link to="/conductor" className="text-bird-300 hover:underline">Soy conductor</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
