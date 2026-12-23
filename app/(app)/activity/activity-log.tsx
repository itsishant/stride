"use client";

import { ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Choice } from "@/components/app/choice";
import { Confirm } from "@/components/app/confirm";
import { Load, useApi } from "@/components/app/load";
import { useLog } from "@/components/app/log-dialog";
import { PageTitle } from "@/components/app/page-title";
import { Button } from "@/components/ui/button";
import { api, refreshAll } from "@/lib/api";
import { ACTIVITIES, ACTIVITY_TYPES, INTENSITIES, type ActivityType } from "@/lib/catalog";
import { friendlyDay, number, plural } from "@/lib/format";
import type { Activity, ActivityPage, Progress } from "@/lib/types";

const details = ({ minutes, intensity, distanceKm, steps, reps, calories }: Activity) =>
  [
    `${number(minutes)} min`,
    INTENSITIES[intensity].toLowerCase(),
    distanceKm > 0 && `${number(distanceKm)} km`,
    steps > 0 && plural(steps, "step"),
    reps > 0 && plural(reps, "rep"),
    `${number(calories)} kcal`,
  ]
    .filter(Boolean)
    .join(", ");

function Row({ activity }: { activity: Activity }) {
  const log = useLog();
  const { icon: Icon, label } = ACTIVITIES[activity.type];
  const remove = async () => {
    await api(`/activities/${activity._id}`, "DELETE");
    toast.success("Activity deleted");
    await refreshAll();
  };
  return (
    <li className="flex items-center gap-4 border-t py-4 first:border-0">
      <span className="grid size-12 shrink-0 place-items-center rounded-full bg-peach sm:size-14">
        <Icon className="size-6" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-lg font-semibold">
          {label} <span className="text-base font-normal whitespace-nowrap text-muted-foreground">+{activity.points} points</span>
        </p>
        <p>{details(activity)}</p>
        {activity.note && <p className="break-words text-muted-foreground">{activity.note}</p>}
      </div>
      <div className="flex shrink-0">
        <Button variant="ghost" size="icon" aria-label={`Edit ${label}`} onClick={() => log(activity)}>
          <Pencil />
        </Button>
        <Confirm
          trigger={
            <Button variant="ghost" size="icon" aria-label={`Delete ${label}`}>
              <Trash2 />
            </Button>
          }
          title={`Delete this ${label.toLowerCase()} session?`}
          body="Its points go too, along with any badge or challenge that depended on it."
          action="Delete activity"
          onConfirm={remove}
        />
      </div>
    </li>
  );
}

export function ActivityLog() {
  const [type, setType] = useState<ActivityType | "all">("all");
  const [page, setPage] = useState(1);
  const log = useLog();
  const { data: progress } = useApi<Progress>("/progress");
  const path = `/activities?page=${page}${type === "all" ? "" : `&type=${type}`}`;
  const { data: pager } = useApi<ActivityPage>(path, { keepPreviousData: true });

  return (
    <>
      <PageTitle title="Everything you've done">
        {progress && progress.totals.all.sessions > 0 && (
          <p>
            {plural(progress.totals.all.sessions, "session")}, {number(progress.totals.all.minutes)} active minutes and {number(progress.totals.all.distanceKm)} km so far.
          </p>
        )}
      </PageTitle>
      <div className="-mx-5 overflow-x-auto px-5 pb-3 sm:mx-0 sm:px-0">
        <Choice
          legend="Filter by activity"
          hideLegend
          selected={[type]}
          onPick={(value) => {
            setType(value);
            setPage(1);
          }}
          className="w-max flex-nowrap p-1 lg:w-auto lg:flex-wrap"
          options={[{ value: "all" as const, label: "All" }, ...ACTIVITY_TYPES.map((value) => ({ value, label: ACTIVITIES[value].label }))]}
        />
      </div>
      <Load<ActivityPage> path={path} className="mt-4 min-h-96">
        {({ items }) => {
          if (!items.length) {
            return (
              <div className="mt-4 grid justify-items-start gap-5 rounded-3xl bg-sand p-8 sm:p-12">
                <p className="text-xl font-semibold">
                  {page > 1 ? "This page is empty now." : type === "all" ? "Nothing logged yet." : `No ${ACTIVITIES[type].label.toLowerCase()} logged yet.`}
                </p>
                {page > 1 ? (
                  <Button onClick={() => setPage(1)}>Go to the first page</Button>
                ) : (
                  <Button onClick={() => log(type === "all" ? {} : { type })}>Log activity</Button>
                )}
              </div>
            );
          }
          const days = [...new Set(items.map((item) => item.day))];
          return (
            <div className="mt-4 grid gap-8">
              {days.map((day) => (
                <section key={day} className="grid gap-2 lg:grid-cols-[220px_1fr] lg:gap-8">
                  <h2 className="text-xl font-semibold lg:pt-6">{progress ? friendlyDay(day, progress.today) : day}</h2>
                  <ul className="rounded-2xl border bg-card px-4 sm:px-6">
                    {items.filter((activity) => activity.day === day).map((activity) => (
                      <Row key={activity._id} activity={activity} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          );
        }}
      </Load>
      {pager && pager.pages > 1 && (
        <nav aria-label="Pages" className="mt-8 flex items-center justify-center gap-4">
          <Button variant="outline" size="icon" aria-label="Newer activities" aria-disabled={page === 1} className="aria-disabled:opacity-40" onClick={() => page > 1 && setPage(page - 1)}>
            <ChevronLeft />
          </Button>
          <p>
            Page {page} of {pager.pages}, {plural(pager.total, "session")}
          </p>
          <Button variant="outline" size="icon" aria-label="Older activities" aria-disabled={page >= pager.pages} className="aria-disabled:opacity-40" onClick={() => page < pager.pages && setPage(page + 1)}>
            <ChevronRight />
          </Button>
        </nav>
      )}
    </>
  );
}
