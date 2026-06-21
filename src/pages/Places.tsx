import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../lib/auth/AuthContext";
import {
  getSavedPlaces,
  addSavedPlace,
  removeSavedPlace,
  SavedPlace,
} from "../lib/userData";
import type { Place } from "../lib/types";
import PlaceSearch from "../components/PlaceSearch";

const ICON: Record<SavedPlace["icon"], JSX.Element> = {
  home: <path d="M3 11l9-8 9 8M5 10v10h14V10" strokeLinecap="round" strokeLinejoin="round" />,
  work: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2" /></>,
  star: <path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.9L12 16.9 6.8 19.2l1-5.9L3.5 9.2l5.9-.9z" strokeLinejoin="round" />,
};

export default function Places() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [places, setPlaces] = useState<SavedPlace[]>([]);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (user) setPlaces(getSavedPlaces(user.id));
  }, [user]);

  function add(p: Place) {
    if (!user) return;
    setPlaces(addSavedPlace(user.id, p, "star"));
    setAdding(false);
  }
  function remove(id: string) {
    if (!user) return;
    setPlaces(removeSavedPlace(user.id, id));
  }

  return (
    <div className="relative min-h-screen bg-ink-950 text-white">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-bird-500/15 blur-[130px]" />

      <header className="sticky top-0 z-10 flex items-center gap-3 border-b border-white/5 bg-ink-950/80 px-5 py-4 backdrop-blur-xl">
        <button onClick={() => navigate(-1)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.05] transition hover:bg-white/10">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <h1 className="font-display text-xl font-bold">Lugares guardados</h1>
      </header>

      <main className="relative z-[1] mx-auto max-w-lg px-5 py-6">
        <div className="space-y-2.5">
          {places.map((p) => (
            <div key={p.id} className="glass flex items-center gap-3 rounded-2xl p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-bird-500/10 text-bird-300">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{ICON[p.icon]}</svg>
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-display font-semibold text-white">{p.label}</div>
                <div className="truncate text-xs text-white/45">{p.address}</div>
              </div>
              <button onClick={() => remove(p.id)} className="flex h-9 w-9 items-center justify-center rounded-full text-white/40 transition hover:bg-white/[0.06] hover:text-red-300">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m2 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {adding ? (
            <motion.div
              key="search"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 overflow-visible"
            >
              <PlaceSearch onSelect={add} autoFocus placeholder="Buscar dirección para guardar…" />
              <button onClick={() => setAdding(false)} className="mt-2 w-full text-center text-sm text-white/45 hover:text-white/70">
                Cancelar
              </button>
            </motion.div>
          ) : (
            <motion.button
              key="addbtn"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onClick={() => setAdding(true)}
              className="btn-ghost mt-4 w-full"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" strokeLinecap="round"/></svg>
              Agregar lugar
            </motion.button>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
