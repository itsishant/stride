"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "cn";
import { LazyScene } from "./lazy-scene";
import { StretchText } from "./stretch-text";

const STEPS = [
  { title: "Log it", body: "Pick an activity, add the minutes, and you are done." },
  { title: "See your pattern", body: "Your last week against your last four tells it when to push and when to rest." },
  { title: "Get three picks", body: "Fresh ideas every day. Say yes or no and the next ones fit you better." },
  { title: "Join a challenge", body: "Go up against other members, or beat a target built from your own average." },
  { title: "Watch it add up", body: "Streaks, medals and a clear report show how consistent you are." },
];
const CHAPTERS = STEPS.length + 1;
const SCREENS_PER_CHAPTER = 170;

export function Journey() {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const read = () => {
      const box = section.current!.getBoundingClientRect();
      const share = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight)));
      progress.current = share;
      setChapter(Math.min(CHAPTERS - 1, Math.round(share * (CHAPTERS - 1) + 0.12)));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  return (
    <section id="how" ref={section} className="relative" style={{ height: `${CHAPTERS * SCREENS_PER_CHAPTER}svh` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        <LazyScene progress={progress} />
        <div className="pointer-events-none relative mx-auto h-full max-w-[1200px] px-5 sm:px-8">
          <div
            className={cn(
              "absolute inset-x-5 bottom-8 transition duration-700 sm:inset-x-8 sm:bottom-14",
              chapter === 0 ? "opacity-100" : "-translate-y-10 opacity-0",
            )}
          >
            <h1 className="display text-[clamp(2.6rem,7vw,5.6rem)]">
              <StretchText lines={["Stay in", "the loop."]} />
            </h1>
            <p className="mt-4 text-lg">Move a little. Keep the streak.</p>
          </div>

          <ol className="absolute inset-x-5 bottom-10 sm:inset-x-8 md:top-1/2 md:bottom-auto md:right-auto md:w-[350px] md:-translate-y-1/2">
            {STEPS.map((step, index) => {
              const active = chapter === index + 1;
              return (
                <li
                  key={step.title}
                  aria-hidden={!active}
                  className={cn(
                    "absolute inset-x-0 bottom-0 rounded-2xl border bg-cream/90 p-5 backdrop-blur-md transition duration-700 sm:p-6 md:top-1/2 md:bottom-auto md:-translate-y-1/2",
                    active ? "opacity-100" : chapter > index + 1 ? "-mb-10 opacity-0 md:mt-[-40px]" : "mb-[-40px] opacity-0 md:mt-10",
                  )}
                >
                  <h2 className="display text-[clamp(1.5rem,2.4vw,2rem)] text-balance">{step.title}</h2>
                  <p className="mt-2.5 leading-relaxed">{step.body}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
