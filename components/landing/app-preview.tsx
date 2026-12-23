"use client";

import { Armchair } from "lucide-react";
import { useState } from "react";
import { cn } from "cn";
import { Bars } from "@/components/app/bars";
import { TrackPanel } from "@/components/app/track-panel";
import { ACTIVITIES, type ActivityType } from "@/lib/catalog";
import type { Goal } from "@/lib/types";

const WEEK: { day: string; type?: ActivityType; minutes: number; km: number }[] = [
  { day: "Monday", type: "walking", minutes: 30, km: 2.5 },
  { day: "Tuesday", type: "yoga", minutes: 24, km: 0 },
  { day: "Wednesday", minutes: 0, km: 0 },
  { day: "Thursday", type: "running", minutes: 34, km: 5.1 },
  { day: "Friday", type: "badminton", minutes: 40, km: 0 },
  { day: "Saturday", type: "cycling", minutes: 30, km: 7.4 },
  { day: "Sunday", minutes: 0, km: 0 },
];

const goalsAt = (index: number): Goal[] => {
  const past = WEEK.slice(0, index + 1);
  const sum = (key: "minutes" | "km") => Math.round(past.reduce((total, day) => total + day[key], 0) * 10) / 10;
  return [
    { _id: "minutes", metric: "minutes" as const, target: 150, value: sum("minutes") },
    { _id: "sessions", metric: "sessions" as const, target: 5, value: past.filter((day) => day.type).length },
    { _id: "distance", metric: "distanceKm" as const, target: 15, value: sum("km") },
  ].map((goal) => ({ ...goal, period: "week", done: goal.value >= goal.target }));
};

export function AppPreview() {
  const [index, setIndex] = useState(3);
  const { day, type, minutes } = WEEK[index];
  const Icon = type ? ACTIVITIES[type].icon : Armchair;

  return (
    <section id="product" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-16 sm:px-8 sm:py-22">
      <div className="text-center">
        <h2 className="display text-[clamp(1.75rem,3.2vw,2.7rem)] text-balance">Your week, laid out like a track</h2>
        <p className="mt-3 text-muted-foreground">Each goal gets a lane. Pick a day in this sample week and watch the lap fill up.</p>
      </div>
      <div className="mt-9 rounded-3xl bg-sand p-3 sm:p-4">
        <div role="group" aria-label="Day of the sample week" className="mb-3 grid grid-cols-7 gap-1 sm:mb-4 sm:gap-2">
          {WEEK.map((item, position) => (
            <button
              key={item.day}
              type="button"
              aria-pressed={position === index}
              onClick={() => setIndex(position)}
              className={cn("rounded-full py-2.5 text-sm font-semibold transition-colors", position === index ? "bg-ink text-cream" : "hover:bg-peach")}
            >
              {item.day.slice(0, 3)}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:gap-4 lg:grid-cols-[1.45fr_1fr]">
          <TrackPanel goals={goalsAt(index)} avatar="f1" />
          <div className="grid gap-3 sm:gap-4">
            <div aria-live="polite" className="flex items-center gap-4 rounded-2xl bg-orange p-5 sm:p-6">
              <span className="grid size-13 shrink-0 place-items-center rounded-full bg-ink text-cream">
                <Icon className="size-6" aria-hidden />
              </span>
              <div className="flex-1">
                <p className="text-sm">{day}</p>
                <p className="text-xl font-semibold">{type ? ACTIVITIES[type].label : "Rest day"}</p>
              </div>
              {type && (
                <p className="text-right font-semibold">
                  {minutes} min
                  <span className="block text-sm font-normal">+{minutes * 1.5} points</span>
                </p>
              )}
            </div>
            <div className="rounded-2xl bg-card p-5 sm:p-6">
              <h3 className="font-semibold">Active minutes</h3>
              <Bars
                className="mt-8"
                unit="min"
                caption="Active minutes for each day of a sample week"
                bars={WEEK.map((item, position) => ({
                  key: item.day,
                  label: item.day.slice(0, 3),
                  title: item.day,
                  value: item.minutes,
                  strong: position === index,
                }))}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
