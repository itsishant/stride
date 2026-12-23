"use client";

import { useState } from "react";
import { cn } from "cn";
import { number } from "@/lib/format";

type Bar = { key: string; label: string; title: string; value: number; strong?: boolean };

const ceiling = (value: number) => {
  const steps = [30, 60, 90, 120, 180, 240, 300, 420, 600, 900, 1200, 1800, 2400, 3600];
  return steps.find((step) => step >= value) ?? Math.ceil(value / 1200) * 1200;
};

export function Bars({ bars, unit, caption, every = 1, className }: { bars: Bar[]; unit: string; caption: string; every?: number; className?: string }) {
  const [active, setActive] = useState<number | null>(null);
  const top = ceiling(Math.max(...bars.map((bar) => bar.value)));
  const current = active === null ? null : bars[active];

  return (
    <figure className={className}>
      <div className="flex gap-3">
        <div className="flex h-52 w-9 shrink-0 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums" aria-hidden>
          <span className="-translate-y-1/2">{number(top)}</span>
          <span>{number(top / 2)}</span>
          <span className="translate-y-1/2">0</span>
        </div>
        <div className="relative min-w-0 flex-1">
          <div className="pointer-events-none absolute inset-x-0 top-0 flex h-52 flex-col justify-between" aria-hidden>
            <span className="border-t" />
            <span className="border-t" />
            <span className="border-t border-input" />
          </div>
          <div className="relative flex h-52" onPointerLeave={() => setActive(null)}>
            {bars.map((bar, index) => (
              <button
                key={bar.key}
                type="button"
                aria-label={`${bar.title}: ${number(bar.value)} ${unit}`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(index)}
                className="group flex h-full min-w-0 flex-1 items-end justify-center px-px"
              >
                <span
                  className={cn(
                    "w-full max-w-6 rounded-t-[4px] transition-[height,background-color] duration-500",
                    active === index ? "bg-blue" : bar.strong === false ? "bg-[#ffab78]" : "bg-orange",
                  )}
                  style={{ height: `${(bar.value / top) * 100}%` }}
                />
              </button>
            ))}
          </div>
          <div className="mt-2 flex text-xs text-muted-foreground" aria-hidden>
            {bars.map((bar, index) => (
              <span key={bar.key} className="relative h-4 min-w-0 flex-1">
                {index % every === 0 && <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{bar.label}</span>}
              </span>
            ))}
          </div>
          {current && (
            <div
              className="pointer-events-none absolute -top-3 z-10 -translate-y-full rounded-lg bg-ink px-3 py-2 text-sm whitespace-nowrap text-cream"
              style={{
                left: `${((active! + 0.5) / bars.length) * 100}%`,
                transform: `translate(${active! < bars.length * 0.2 ? "-15%" : active! > bars.length * 0.8 ? "-85%" : "-50%"}, -100%)`,
              }}
            >
              <span className="block font-semibold">
                {number(current.value)} {unit}
              </span>
              <span className="text-cream/80">{current.title}</span>
            </div>
          )}
        </div>
      </div>
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}
