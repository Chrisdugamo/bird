import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../lib/auth/AuthContext";
import {
  getPayments,
  addPayment,
  removePayment,
  setDefaultPayment,
  PaymentMethod,
} from "../lib/userData";

function brandOf(num: string): "visa" | "mastercard" {
  return num.trim().startsWith("4") ? "visa" : "mastercard";
}

function Logo({ kind }: { kind: PaymentMethod["kind"] }) {
  if (kind === "cash")
    return (
      <span className="flex h-10 w-12 items-center justify-center rounded-lg bg-bird-500/15 text-bird-300">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>
      </span>
    );
  if (kind === "visa")
    return <span className="flex h-10 w-12 items-center justify-center rounded-lg bg-[#1434CB] text-[10px] font-extrabold italic text-white">VISA</span>;
  return (
    <span className="flex h-10 w-12 items-center justify-center rounded-lg bg-ink-700">
      <span className="flex"><span className="h-4 w-4 rounded-full bg-[#EB001B]" /><span className="-ml-2 h-4 w-4 rounded-full bg-[#F79E1B]/90" /></span>
    </span>
  );
}

export default function Payments() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (user) setMethods(getPayments(user.id));
  }, [user]);

  if (!user) return null;

  return (
    <div className="relative min-h-screen bg-ink-950 text-white">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[24rem] w-[24rem] -translate-x-1/2 rounded-full bg-bird-500/15 blur-[130px]" />
      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-white/5 bg-ink-950/80 px-5 py-4 backdrop-blur-xl">
        <button onClick={() => navigate(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] transition hover:bg-white/10">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <h1 className="font-display text-xl font-bold">Métodos de pago</h1>
      </header>

      <main className="relative z-[1] mx-auto max-w-md px-5 py-6">
        <div className="mb-2 text-xs font-medium uppercase tracking-wider text-white/40">Tus métodos</div>
        <div className="space-y-2.5">
          {methods.map((m) => (
            <div key={m.id} className="glass flex items-center gap-3 rounded-2xl p-3.5">
              <Logo kind={m.kind} />
              <button onClick={() => setMethods(setDefaultPayment(user.id, m.id))} className="flex-1 text-left">
                <div className="font-display font-semibold text-white">{m.label}</div>
                <div className="text-xs text-white/45">{m.holder || (m.kind === "cash" ? "Pago en efectivo" : "Tarjeta")}</div>
              </button>
              {m.isDefault ? (
                <span className="rounded-full bg-bird-500/15 px-3 py-1 text-[0.65rem] font-semibold text-bird-300">Predeterminado</span>
              ) : (
                <button onClick={() => setMethods(setDefaultPayment(user.id, m.id))} className="text-[0.7rem] text-white/40 hover:text-bird-300">Usar</button>
              )}
              {m.kind !== "cash" && (
                <button onClick={() => setMethods(removePayment(user.id, m.id))} className="flex h-8 w-8 items-center justify-center rounded-full text-white/35 hover:bg-white/[0.06] hover:text-red-300">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m2 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </button>
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {adding ? (
            <AddCard
              key="form"
              onCancel={() => setAdding(false)}
              onAdd={(num, exp, holder) => {
                const last4 = num.replace(/\D/g, "").slice(-4);
                const kind = brandOf(num);
                setMethods(addPayment(user.id, { kind, label: `•••• ${last4}`, holder: holder || `${exp}` }));
                setAdding(false);
              }}
            />
          ) : (
            <motion.button
              key="add"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setAdding(true)}
              className="btn-ghost mt-4 w-full"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" strokeLinecap="round"/></svg>
              Agregar método de pago
            </motion.button>
          )}
        </AnimatePresence>

        <p className="mt-5 text-center text-xs leading-relaxed text-white/30">
          Prototipo: las tarjetas son de demostración (solo se guardan los últimos 4 dígitos, localmente). No ingreses datos reales.
        </p>
      </main>
    </div>
  );
}

function AddCard({ onAdd, onCancel }: { onAdd: (num: string, exp: string, holder: string) => void; onCancel: () => void }) {
  const [num, setNum] = useState("");
  const [exp, setExp] = useState("");
  const [holder, setHolder] = useState("");
  const valid = num.replace(/\D/g, "").length >= 13;
  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="glass-strong mt-4 overflow-hidden rounded-2xl p-4">
      <div className="mb-3 font-display font-semibold text-white">Nueva tarjeta</div>
      <input value={num} onChange={(e) => setNum(e.target.value)} inputMode="numeric" placeholder="Número de tarjeta (demo: 4242 4242 4242 4242)"
        className="mb-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-bird-500/50 focus:outline-none" />
      <div className="mb-3 flex gap-2">
        <input value={exp} onChange={(e) => setExp(e.target.value)} placeholder="MM/AA"
          className="w-1/2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-bird-500/50 focus:outline-none" />
        <input value={holder} onChange={(e) => setHolder(e.target.value)} placeholder="Titular"
          className="w-1/2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-white/30 focus:border-bird-500/50 focus:outline-none" />
      </div>
      <div className="flex gap-2">
        <button onClick={onCancel} className="btn-ghost flex-1 !py-3">Cancelar</button>
        <button onClick={() => onAdd(num, exp, holder)} disabled={!valid} className="btn-primary flex-1 !py-3">Agregar</button>
      </div>
    </motion.div>
  );
}
