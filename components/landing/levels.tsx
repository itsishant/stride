import type { CSSProperties } from "react";
import { number } from "@/lib/format";

const TITLES = ["Warm-up", "First lap", "Pacer", "Strider", "Front runner", "Distance", "Tempo", "Relay captain", "Record chaser", "Champion"];

export function Levels() {
  return (
    <section id="levels" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-16 sm:px-8 sm:py-22">
      <div className="text-center">
        <h2 className="display text-[clamp(1.75rem,3.2vw,2.7rem)] text-balance">From <span className="whitespace-nowrap">warm-up</span> to champion</h2>
        <p className="mt-3 text-muted-foreground">
          Activities, medals and challenges all add points. Here is what each level takes.
        </p>
      </div>
      <ol className="mt-9 grid gap-2 lg:h-[320px] lg:grid-cols-10 lg:items-end">
        {TITLES.map((title, index) => (
          <li
            key={title}
            className="level-step flex items-center justify-between gap-3 rounded-full px-5 py-2.5 lg:flex-col lg:items-start lg:rounded-b-none lg:rounded-t-2xl lg:px-3 lg:py-3"
            style={{ "--rise": `${40 + index * 6.6}%`, background: `color-mix(in oklab, var(--orange) ${index * 11}%, var(--sand))` } as CSSProperties}
          >
            <span className="flex items-center gap-3 lg:block">
              <span className="display block w-9 text-xl lg:w-auto lg:text-2xl">{index + 1}</span>
              <span className="block text-[15px] leading-snug font-semibold lg:mt-0.5 lg:text-sm xl:text-[15px]">{title}</span>
            </span>
            <span className="text-[15px] tabular-nums">{number(60 * (index + 1) * index)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
