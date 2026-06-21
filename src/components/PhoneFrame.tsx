import { ReactNode } from "react";

/**
 * Centers app screens inside a tasteful phone shell on desktop,
 * and goes edge-to-edge on small screens.
 */
export default function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-ink-950 bg-ink-radial p-0 sm:p-6">
      <div
        className="relative h-screen w-full overflow-hidden bg-ink-900 sm:h-[860px] sm:max-h-[92vh] sm:w-[400px] sm:rounded-[2.75rem] sm:border sm:border-white/10 sm:shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
      >
        {/* notch (desktop only) */}
        <div className="pointer-events-none absolute left-1/2 top-0 z-[1200] hidden -translate-x-1/2 sm:block">
          <div className="mt-2 h-6 w-32 rounded-full bg-black/80" />
        </div>
        {children}
      </div>
    </div>
  );
}
