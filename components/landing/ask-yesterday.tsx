"use client";

import { useState } from "react";
import { cn } from "cn";
import { ACTIVITIES, type ActivityType } from "@/lib/catalog";

const DAYS: { label: string; state: string; pick: ActivityType; plan: string; reason: string }[] = [
  { label: "I rested", state: "Ready to build", pick: "cycling", plan: "35 minutes, moderate", reason: "You are fresh, so this is slightly longer than your usual 30 minutes." },
  { label: "I went all out", state: "Time to recover", pick: "yoga", plan: "20 minutes, easy", reason: "Your recent load was high, so this one is gentle and still keeps the streak." },
];

export function AskYesterday() {
  const [index, setIndex] = useState(1);
  const day = DAYS[index];
  const { icon: Icon, label } = ACTIVITIES[day.pick];

  return (
    <section id="suggestions" className="scroll-mt-14 mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-22">
      <div className="grid gap-10 overflow-hidden rounded-3xl bg-blue p-6 text-cream sm:p-9 lg:grid-cols-2 lg:gap-14 lg:p-12">
        <div>
          <h2 className="display text-[clamp(1.75rem,3.2vw,2.7rem)] text-balance">How did yesterday go?</h2>
          <p className="mt-3 max-w-[42ch] leading-relaxed text-cream/85">Pick an answer and see how today&apos;s suggestion changes with it.</p>
          <div className="mt-8 flex flex-wrap gap-3" role="group" aria-label="How yesterday went">
            {DAYS.map((option, position) => (
              <button
                key={option.label}
                type="button"
                aria-pressed={position === index}
                onClick={() => setIndex(position)}
                className={cn(
                  "min-h-11 rounded-full px-4 text-[15px] font-semibold transition-colors [--ring:var(--cream)]",
                  position === index ? "bg-orange text-ink" : "bg-cream/15 hover:bg-cream/25",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div aria-live="polite" className="self-end rounded-2xl bg-cream p-5 text-ink sm:p-7">
          <p className="text-muted-foreground">{day.state}</p>
          <div key={index} className="mt-4 flex animate-in items-center gap-4 duration-500 fade-in slide-in-from-right-6">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-orange">
              <Icon className="size-6" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="display text-xl min-[390px]:text-2xl sm:text-3xl">{label}</p>
              <p className="mt-1">{day.plan}</p>
            </div>
          </div>
          <p className="mt-5 border-t pt-4 leading-relaxed">{day.reason}</p>
        </div>
      </div>
    </section>
  );
}
