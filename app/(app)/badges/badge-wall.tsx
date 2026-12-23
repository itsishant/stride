"use client";

import { Load } from "@/components/app/load";
import { PageTitle } from "@/components/app/page-title";
import { Medal } from "@/components/medal";
import { plural } from "@/lib/format";
import type { Progress } from "@/lib/types";

export function BadgeWall() {
  return (
    <Load<Progress> path="/progress" className="min-h-[70svh]">
      {({ badges, user, streak, longestStreak }) => {
        const earned = badges.filter((badge) => badge.earnedAt);
        const next = badges.filter((badge) => !badge.earnedAt).sort((a, b) => b.progress / b.goal - a.progress / a.goal)[0];
        return (
          <>
            <PageTitle title={earned.length ? `${earned.length} of ${badges.length} medals` : "Your first medal is one activity away"}>
              <p>
                Level {user.level.level}, {user.level.title}. Current streak {plural(streak, "day")}, best {plural(longestStreak, "day")}.
                {next && ` Closest next: ${next.name}.`}
              </p>
            </PageTitle>
            <div className="grid grid-cols-2 gap-x-5 gap-y-12 rounded-3xl border bg-card px-5 py-10 sm:grid-cols-3 sm:p-12 lg:grid-cols-4 lg:gap-y-16">
              {badges.map((badge, index) => (
                <Medal key={badge.id} badge={{ ...badge, earned: Boolean(badge.earnedAt) }} tone={index} />
              ))}
            </div>
          </>
        );
      }}
    </Load>
  );
}
