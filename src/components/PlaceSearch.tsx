import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { searchPlaces } from "../lib/geocode";
import { useApp } from "../lib/store";
import type { Place } from "../lib/types";

interface Props {
  onSelect: (p: Place) => void;
  placeholder?: string;
  autoFocus?: boolean;
}

export default function PlaceSearch({ onSelect, placeholder = "Buscar destino…", autoFocus }: Props) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const myLocation = useApp((s) => s.myLocation);
  const myCountry = useApp((s) => s.myCountry);

  useEffect(() => {
    if (q.trim().length < 3) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      abortRef.current?.abort();
      const ac = new AbortController();
      abortRef.current = ac;
      try {
        const r = await searchPlaces(q, ac.signal, {
          center: myLocation ?? undefined,
          countryCode: myCountry,
        });
        setResults(r);
        setOpen(true);
      } catch (e) {
        if (!(e instanceof DOMException && e.name === "AbortError")) setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [q]);

  function pick(p: Place) {
    onSelect(p);
    setQ("");
    setResults([]);
    setOpen(false);
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-3 rounded-2xl bg-white/[0.04] px-4 py-3.5 ring-1 ring-bird-500/30 focus-within:ring-bird-500/60">
        <span className="h-2.5 w-2.5 rounded-sm bg-white" />
        <input
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-white placeholder:text-white/35 focus:outline-none"
        />
        {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/15 border-t-bird-400" />}
      </div>

      <AnimatePresence>
        {open && (results.length > 0 || (!loading && q.trim().length >= 3)) && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="glass-strong absolute inset-x-0 top-full z-[1300] mt-2 max-h-72 overflow-y-auto rounded-2xl p-1.5 shadow-card"
          >
            {results.length === 0 ? (
              <div className="px-3 py-4 text-center text-sm text-white/40">Sin resultados</div>
            ) : (
              results.map((p, i) => (
                <button
                  key={`${p.label}-${i}`}
                  onClick={() => pick(p)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[0.06]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.05] text-white/55">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-5.7-7-11a7 7 0 1114 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm text-white">{p.label}</div>
                    <div className="truncate text-xs text-white/40">{p.address}</div>
                  </div>
                </button>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
