"use client";

import Link from "next/link";
import { Bars } from "@/components/app/bars";
import { Load } from "@/components/app/load";
import { Meter } from "@/components/app/meter";
import { Race } from "@/components/app/race";
import { CoachFigure } from "@/components/app/coach-figure";
import { Suggestions } from "@/components/app/suggestions";
import { TrackPanel } from "@/components/app/track-panel";
import { buttonVariants } from "@/components/ui/button";
import { number, plural, soFar, weekdayOf } from "@/lib/format";
import type { Challenges, Goal, Leaderboard, Progress } from "@/lib/types";

const headline = ({ streak, activeToday }: Progress) => {
  if (activeToday && streak > 1) return `${streak} days running.`;
  if (activeToday) return "You showed up today.";
  if (streak > 0) return `Move today to make it ${streak + 1}.`;
  return "Start a new streak today.";
};

const subline = ({ streak, activeToday, longestStreak, totals }: Progress) => {
  if (activeToday) return `${plural(totals.today.minutes, "minute")} so far today, worth ${plural(totals.today.points, "point")}.`;
  if (streak > 0) return `Your ${streak}-day streak holds until midnight.`;
  if (longestStreak > 1) return `Your best is ${longestStreak} days. One activity gets you going again.`;
  return "Any activity counts, even a ten-minute walk.";
};

const RUNGS = 10;

function LevelLadder({ progress }: { progress: Progress }) {
  const { level, points } = progress.user;
  const first = Math.max(1, level.level - RUNGS + 3);
  const share = (points - level.floor) / (level.next - level.floor);
  return (
    <section>
      <h2 className="text-xl font-semibold">Level {level.level}</h2>
      <p className="display mt-1 text-[clamp(2rem,3.4vw,3rem)] break-words">{level.title}</p>
      <div className="mt-7 flex h-36 items-end gap-1.5" aria-hidden>
        {Array.from({ length: RUNGS }, (_, index) => {
          const rung = first + index;
          const filled = rung < level.level ? 1 : rung === level.level ? share : 0;
          return (
            <span key={rung} className="relative flex-1 overflow-hidden rounded-t-md bg-peach" style={{ height: `${22 + index * 8.6}%` }}>
              <span className="absolute inset-x-0 bottom-0 bg-orange" style={{ height: `${filled * 100}%` }} />
            </span>
          );
        })}
      </div>
      <p className="mt-4 border-t border-input/60 pt-4">
        {number(points)} points. {number(level.next - points)} more to reach level {level.level + 1}.
      </p>
    </section>
  );
}

function JoinedChallenges() {
  return (
    <Load<Challenges> path="/challenges" className="min-h-72 rounded-3xl">
      {({ items }) => {
        const joined = items.filter((item) => item.joined);
        return (
          <section>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-2xl font-semibold">Your challenges</h2>
              <Link href="/challenges" className="font-semibold underline underline-offset-4">
                See all
              </Link>
            </div>
            {joined.length ? (
              <ul className="mt-5 grid gap-x-14 md:grid-cols-2">
                {joined.map((item) => (
                  <li key={item.id} className="border-t border-input/60 py-5">
                    <p className="flex items-baseline justify-between gap-3">
                      <span className="text-lg font-semibold">{item.name}</span>
                      <span className="shrink-0">{item.completed ? "Finished" : `${soFar(item.progress)} of ${number(item.target)} ${item.unit}`}</span>
                    </p>
                    <Meter value={item.progress} max={item.target} label={item.name} className="mt-3 h-2" />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-muted-foreground">You have not joined one yet. Finishing a challenge earns 80 to 400 points.</p>
            )}
          </section>
        );
      }}
    </Load>
  );
}

export function Today() {
  return (
    <Load<Progress> path="/progress" className="min-h-[70svh] rounded-3xl">
      {(progress) => (
        <div className="grid gap-14 lg:gap-20">
          <Load<{ items: Goal[] }> path="/goals" className="min-h-96 rounded-3xl">
            {({ items }) => (
              <TrackPanel
                goals={items}
                avatar={progress.user.avatar}
                heading={
                  <>
                    <h1 className="display text-[clamp(2rem,4vw,3.3rem)] text-balance">{headline(progress)}</h1>
                    <p className="mt-3 text-cream/85">{subline(progress)}</p>
                  </>
                }
              />
            )}
          </Load>
          <Suggestions />
          <section className="flex items-center gap-6 overflow-hidden rounded-3xl bg-ink px-6 py-8 text-cream sm:gap-12 sm:px-11">
            <div className="flex-1">
              <h2 className="display text-[clamp(1.5rem,2.6vw,2.1rem)] text-balance">Let the camera count your reps</h2>
              <p className="mt-2 mb-6 text-cream/85">Squats, jumping jacks and push-ups. Every full rep is a point.</p>
              <Link href="/coach" className={buttonVariants()}>
                Open the coach
              </Link>
            </div>
            <CoachFigure exercise="jacks" className="h-32 shrink-0 max-[389px]:hidden sm:h-48" />
          </section>
          <div className="grid gap-14 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
            <section>
              <h2 className="text-2xl font-semibold">
                {plural(progress.totals.week.minutes, "active minute")} this week
              </h2>
              <p className="mt-1 text-muted-foreground">Spread over {plural(progress.totals.week.activeDays, "day")}</p>
              <Bars
                className="mt-9"
                unit="min"
                caption="Active minutes for each day of this week"
                bars={progress.week.map(({ day, minutes }) => ({
                  key: day,
                  label: weekdayOf(day),
                  title: day === progress.today ? "Today" : weekdayOf(day),
                  value: minutes,
                  strong: day === progress.today,
                }))}
              />
            </section>
            <LevelLadder progress={progress} />
          </div>
          <Load<Leaderboard> path="/leaderboard" className="min-h-72 rounded-3xl">
            {({ items }) => (
              <section className="overflow-hidden rounded-3xl bg-orange py-7 sm:py-9">
                <h2 className="display mb-5 px-5 text-[clamp(1.5rem,2.6vw,2.1rem)] sm:px-9">This week&apos;s race</h2>
                {items.length ? <Race items={items} /> : <p className="px-5 sm:px-9">Nobody has logged anything this week. The top spot is open.</p>}
              </section>
            )}
          </Load>
          <JoinedChallenges />
        </div>
      )}
    </Load>
  );
}
