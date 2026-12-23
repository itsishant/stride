"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "cn";

const MIN = 62;
const MAX = 150;
const REST = 112;

export function StretchText({ lines, className }: { lines: string[]; className?: string }) {
  const root = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = root.current!;
    let pending = 0;
    const rows = Array.from(element.querySelectorAll<HTMLElement>("[data-line]"), (row) =>
      Array.from(row.querySelectorAll<HTMLElement>(".stretch-letter")),
    );
    const move = ({ clientX, clientY, pointerType }: PointerEvent) => {
      if (pointerType !== "mouse" || pending) return;
      pending = requestAnimationFrame(() => {
        pending = 0;
        const size = parseFloat(getComputedStyle(element).fontSize);
        for (const row of rows) {
          const pulls = row.map((letter) => {
            const box = letter.getBoundingClientRect();
            const distance = Math.hypot(clientX - (box.left + box.width / 2), (clientY - (box.top + box.height / 2)) * 1.3);
            return Math.exp(-((distance / (size * 1.6)) ** 2));
          });
          const average = pulls.reduce((sum, pull) => sum + pull, 0) / pulls.length;
          row.forEach((letter, index) => {
            const width = Math.min(MAX, Math.max(MIN, REST + (pulls[index] - average) * 90));
            letter.style.setProperty("--wdth", width.toFixed(0));
          });
        }
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(pending);
    };
  }, []);

  return (
    <span ref={root} className={cn("stretch-intro block", className)}>
      <span className="sr-only">{lines.join(" ")}</span>
      {lines.map((line, row) => (
        <span key={line} data-line aria-hidden className="block whitespace-nowrap">
          {Array.from(line).map((letter, index) => (
            <span
              key={index}
              className="stretch-letter"
              style={{ "--i": row * 4 + index, "--wdth": REST } as CSSProperties}
            >
              {letter === " " ? "\u00a0" : letter}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
