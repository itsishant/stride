"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { cn } from "cn";

const watchScroll = (notify: () => void) => {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
};

export function FloatingBar({ children, compactWidth }: { children: ReactNode; compactWidth: string }) {
  const scrolled = useSyncExternalStore(
    watchScroll,
    () => window.scrollY > 24,
    () => false,
  );
  return (
    <header className={cn("pointer-events-none fixed inset-x-0 top-0 z-30 px-3 transition-[padding] duration-300 sm:px-5", scrolled ? "pt-3" : "pt-4 sm:pt-5")}>
      <div
        className={cn(
          "pointer-events-auto mx-auto flex items-center justify-between gap-3 rounded-lg border px-3 transition-all duration-300 sm:px-4",
          scrolled
            ? cn("h-14 border-line-strong/40 bg-cream/80 shadow-[0_10px_30px_-18px_rgb(27_26_69/0.45)] backdrop-blur-md backdrop-saturate-150", compactWidth)
            : "h-15 max-w-[1200px] border-transparent",
        )}
      >
        {children}
      </div>
    </header>
  );
}
