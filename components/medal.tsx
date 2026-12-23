"use client";

import { useState, type CSSProperties, type PointerEvent } from "react";
import { BADGE_ICONS } from "@/lib/catalog";
import { number, soFar } from "@/lib/format";
import type { Badge } from "@/lib/types";

const METALS = [
  { face: "radial-gradient(circle at 32% 26%, #ffb27d, #ff5c00 58%, #d94a00)", rim: "#b93c00", ink: "#1b1a45" },
  { face: "radial-gradient(circle at 32% 26%, #7d8cff, #2238d8 58%, #1a2aa8)", rim: "#141f80", ink: "#fff9ee" },
  { face: "radial-gradient(circle at 32% 26%, #fff, #ffe3c2 55%, #ffc48f)", rim: "#e39a58", ink: "#1b1a45" },
];

const tilt = (event: PointerEvent<HTMLElement>) => {
  if (event.pointerType !== "mouse") return;
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--ry", `${((event.clientX - box.left) / box.width - 0.5) * 38}deg`);
  event.currentTarget.style.setProperty("--rx", `${(0.5 - (event.clientY - box.top) / box.height) * 38}deg`);
};
const settle = (event: PointerEvent<HTMLElement>) => {
  event.currentTarget.style.setProperty("--ry", "0deg");
  event.currentTarget.style.setProperty("--rx", "0deg");
};

type MedalBadge = Pick<Badge, "id" | "name" | "hint" | "goal" | "points" | "progress"> & { earned: boolean };

export function Medal({ badge, tone }: { badge: MedalBadge; tone: number }) {
  const [flipped, setFlipped] = useState(false);
  const Icon = BADGE_ICONS[badge.id];
  const metal = METALS[tone % METALS.length];
  const share = badge.progress / badge.goal;
  const face = badge.earned ? metal.face : "var(--sand)";
  const rim = badge.earned ? metal.rim : "var(--line)";

  return (
    <div className="grid justify-items-center gap-3 text-center">
      <button
        type="button"
        aria-pressed={flipped}
        aria-label={`${badge.name}. ${badge.hint}. ${badge.earned ? "Earned" : `${soFar(badge.progress)} of ${number(badge.goal)}`}`}
        onClick={() => setFlipped((value) => !value)}
        onPointerMove={tilt}
        onPointerLeave={settle}
        className="medal w-full max-w-36 rounded-full"
      >
        <span className="medal-coin block" style={{ "--flip": flipped ? "180deg" : "0deg" } as CSSProperties}>
          {[-6, -4, -2, 0, 2, 4, 6].map((depth) => (
            <span key={depth} className="medal-edge" style={{ background: rim, transform: `translateZ(${depth}px)` }} />
          ))}
          <span className="medal-face" style={{ background: face, transform: "translateZ(7px)", color: badge.earned ? metal.ink : "var(--ink-soft)" }}>
            <svg viewBox="0 0 100 100" className="absolute inset-0" aria-hidden>
              <circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" strokeOpacity={badge.earned ? 0.35 : 0.15} strokeWidth="3" />
              {!badge.earned && share > 0 && (
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="var(--orange)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray={`${share * 100} 100`}
                  transform="rotate(-90 50 50)"
                />
              )}
            </svg>
            <Icon className="size-2/5" strokeWidth={1.9} aria-hidden />
          </span>
          <span
            className="medal-face medal-back p-4 text-[13px] leading-tight font-semibold"
            style={{ background: face, transform: "rotateY(180deg) translateZ(7px)", color: badge.earned ? metal.ink : "var(--ink)" }}
          >
            {badge.hint}
          </span>
        </span>
      </button>
      <span>
        <span className="block font-semibold">{badge.name}</span>
        <span className="block text-sm text-muted-foreground">
          {badge.earned ? `Earned, +${badge.points} points` : `${soFar(badge.progress)} of ${number(badge.goal)}`}
        </span>
      </span>
    </div>
  );
}
