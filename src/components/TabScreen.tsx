import { ReactNode } from "react";
import BottomNav from "./BottomNav";

/** Full-screen passenger tab with header, scrollable body and the floating nav. */
export default function TabScreen({
  title,
  action,
  children,
  nav = true,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  nav?: boolean;
}) {
  return (
    <div className="relative flex h-screen w-full flex-col overflow-hidden bg-ink-950 text-white">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[24rem] w-[24rem] -translate-x-1/2 rounded-full bg-bird-500/12 blur-[130px]" />
      <header className="relative z-[1] flex items-center justify-between px-6 pb-2 pt-8">
        <h1 className="font-display text-3xl font-extrabold">{title}</h1>
        {action}
      </header>
      <div className="relative z-[1] flex-1 overflow-y-auto px-5 pb-32 pt-2">{children}</div>
      {nav && <BottomNav />}
    </div>
  );
}
