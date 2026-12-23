"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, PointerEvent, ReactNode } from "react";
import { cn } from "cn";
import { GOAL_METRICS, type AvatarId } from "@/lib/catalog";
import { number, plural, soFar } from "@/lib/format";
import type { Goal } from "@/lib/types";
import { Avatar } from "./avatar";

const LANE = 26;
const VIEW = { width: 640, height: 380 };
const COLORS = ["#ff5c00", "#fff3df", "#8fa0ff", "#ffb84d"];

const stadium = (lane: number) => {
  const inset = 24 + lane * (LANE + 5);
  const radius = VIEW.height / 2 - inset;
  const left = VIEW.height / 2;
  const right = VIEW.width - left;
  const top = inset;
  const bottom = VIEW.height - inset;
  return { radius, left, right, top, bottom, straight: right - left };
};

const pathOf = (lane: number) => {
  const { radius, left, right, top, bottom } = stadium(lane);
  const middle = VIEW.width / 2;
  return `M ${middle} ${bottom} L ${right} ${bottom} A ${radius} ${radius} 0 0 0 ${right} ${top} L ${left} ${top} A ${radius} ${radius} 0 0 0 ${left} ${bottom} Z`;
};

const pointAt = (lane: number, share: number) => {
  const { radius, left, right, top, bottom, straight } = stadium(lane);
  const middle = VIEW.height / 2;
  const arc = Math.PI * radius;
  let travelled = share * (2 * straight + 2 * arc);
  if (travelled <= straight / 2) return { x: VIEW.width / 2 + travelled, y: bottom };
  travelled -= straight / 2;
  if (travelled <= arc) return { x: right + radius * Math.sin(travelled / radius), y: middle + radius * Math.cos(travelled / radius) };
  travelled -= arc;
  if (travelled <= straight) return { x: right - travelled, y: top };
  travelled -= straight;
  if (travelled <= arc) return { x: left - radius * Math.sin(travelled / radius), y: middle - radius * Math.cos(travelled / radius) };
  return { x: left + (travelled - arc), y: bottom };
};

const lean = (event: PointerEvent<HTMLElement>) => {
  if (event.pointerType !== "mouse") return;
  const box = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty("--rz", `${((event.clientX - box.left) / box.width - 0.5) * 10}deg`);
  event.currentTarget.style.setProperty("--rx", `${(0.5 - (event.clientY - box.top) / box.height) * 14}deg`);
};
const level = (event: PointerEvent<HTMLElement>) => {
  event.currentTarget.style.setProperty("--rz", "0deg");
  event.currentTarget.style.setProperty("--rx", "0deg");
};

export function TrackPanel({ goals, avatar, heading }: { goals: Goal[]; avatar: AvatarId; heading?: ReactNode }) {
  const lanes = goals.slice(0, 4);
  const lead = lanes[0] ? Math.min(1, lanes[0].value / lanes[0].target) : 0;
  const runner = pointAt(0, Math.max(0.004, lead === 1 ? 0.996 : lead));

  return (
    <section aria-label="Goal progress" onPointerMove={lean} onPointerLeave={level} className={cn("flex h-full flex-col overflow-hidden rounded-3xl bg-blue text-cream", heading && "lg:grid lg:grid-cols-[1fr_1.25fr] lg:grid-rows-[1fr_auto]")}>
      {heading && <div className="p-6 pb-0 sm:p-9 sm:pb-0 lg:p-11 lg:pb-0">{heading}</div>}
      <div className={cn("ground mb-[-9%] px-5 pt-12 sm:px-8 sm:pt-6", heading && "lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mb-0 lg:self-center lg:pl-0")}>
        <div className="ground-plane relative mx-auto max-w-[660px]" style={{ aspectRatio: `${VIEW.width}/${VIEW.height}` }}>
          <svg viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} className="absolute inset-0 size-full" aria-hidden>
            {Array.from({ length: 4 }, (_, lane) => {
              const goal = lanes[lane];
              const share = goal ? Math.min(1, goal.value / goal.target) : 0;
              return (
                <g key={lane} fill="none" strokeWidth={LANE}>
                  <path d={pathOf(lane)} stroke="#fff9ee" strokeOpacity={0.13} />
                  {share > 0 && (
                    <path className="lane-fill" d={pathOf(lane)} stroke={COLORS[lane]} pathLength={100} strokeDasharray="100 100" strokeDashoffset={100 - share * 100} />
                  )}
                </g>
              );
            })}
            <path d={`M ${VIEW.width / 2} ${VIEW.height - 11} V ${VIEW.height - 11 - 4 * (LANE + 5)}`} stroke="#fff9ee" strokeWidth="4" />
          </svg>
          <div
            className="track-pin absolute"
            style={
              {
                left: `${(runner.x / VIEW.width) * 100}%`,
                top: `${(runner.y / VIEW.height) * 100}%`,
                transformStyle: "preserve-3d",
                transform: "rotateZ(calc(-1 * var(--rz, 0deg))) rotateX(calc(-42deg - var(--rx, 0deg)))",
              } as CSSProperties
            }
          >
            <span className="absolute bottom-0 left-0 grid w-max -translate-x-1/2 justify-items-center">
              <Avatar id={avatar} className="size-12 ring-4 ring-cream sm:size-16" />
              <span className="h-4 w-1 bg-cream sm:h-5" />
            </span>
          </div>
        </div>
      </div>
      <div className={cn("relative mt-auto p-6 sm:p-8", heading && "sm:p-9 lg:col-start-1 lg:p-11")}>
        {lanes.length ? (
          <ul className={cn("grid gap-x-8 gap-y-4 sm:grid-cols-2", heading && "lg:grid-cols-1 xl:grid-cols-2")}>
            {lanes.map((goal, lane) => {
              const { label, unit } = GOAL_METRICS[goal.metric];
              return (
                <li key={goal._id} className="flex items-start gap-3">
                  <span className="mt-1.5 size-3.5 shrink-0 rounded-full" style={{ background: COLORS[lane] }} aria-hidden />
                  <span>
                    <span className="block text-cream/80">
                      {label} {goal.period === "day" ? "today" : "this week"}
                    </span>
                    <span className="flex items-center gap-2 text-xl font-semibold">
                      {soFar(goal.value)} of {number(goal.target)} {unit}
                      {goal.done && <Check className="size-5" aria-label="Reached" />}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-lg">
            Every goal gets its own lane here.{" "}
            <Link href="/goals" className="font-semibold underline underline-offset-4 [--ring:var(--cream)]">
              Set your first goal
            </Link>
          </p>
        )}
        {goals.length > 4 && (
          <Link href="/goals" className="mt-5 inline-block font-semibold underline underline-offset-4 [--ring:var(--cream)]">
            See {plural(goals.length - 4, "more goal")}
          </Link>
        )}
      </div>
    </section>
  );
}
