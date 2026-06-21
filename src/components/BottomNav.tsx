import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ReactNode } from "react";

interface Tab {
  to: string;
  label: string;
  icon: ReactNode;
}

const TABS: Tab[] = [
  {
    to: "/app",
    label: "Inicio",
    icon: <path d="M3 11l9-8 9 8M5 10v10h14V10" strokeLinecap="round" strokeLinejoin="round" />,
  },
  {
    to: "/app/actividad",
    label: "Actividad",
    icon: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="M8 8h8M8 12h8M8 16h5" strokeLinecap="round" /></>,
  },
  {
    to: "/app/recompensas",
    label: "Premios",
    icon: <><circle cx="12" cy="8" r="5" /><path d="M8.5 12.5L7 21l5-3 5 3-1.5-8.5" strokeLinecap="round" strokeLinejoin="round" /></>,
  },
  {
    to: "/app/cuenta",
    label: "Cuenta",
    icon: <><circle cx="12" cy="8" r="4" /><path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" strokeLinecap="round" /></>,
  },
];

export default function BottomNav() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1150] flex justify-center pb-5">
      <motion.nav
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="glass-strong pointer-events-auto flex items-center gap-1 rounded-full px-2 py-2 shadow-card"
      >
        {TABS.map((t) => {
          const active = t.to === "/app" ? pathname === "/app" : pathname.startsWith(t.to);
          return (
            <button
              key={t.to}
              onClick={() => navigate(t.to)}
              className="relative flex flex-col items-center gap-0.5 rounded-full px-4 py-1.5"
            >
              {active && (
                <motion.span
                  layoutId="navPill"
                  className="absolute inset-0 rounded-full bg-bird-500/15 ring-1 ring-bird-500/30"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke={active ? "#23d99a" : "#9fb0ab"}
                strokeWidth="2"
                className="relative"
              >
                {t.icon}
              </svg>
              <span className={`relative text-[0.6rem] font-medium ${active ? "text-bird-300" : "text-white/45"}`}>
                {t.label}
              </span>
            </button>
          );
        })}
      </motion.nav>
    </div>
  );
}
