"use client";

import { useState } from "react";
import { Bars } from "@/components/app/bars";
import { Choice } from "@/components/app/choice";
import { Load } from "@/components/app/load";
import { PageTitle } from "@/components/app/page-title";
import { ACTIVITIES } from "@/lib/catalog";
import { number, plural, shortDay } from "@/lib/format";
import type { Report } from "@/lib/types";

const RANGES = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
] as const;

const compare = ({ current, previous, days }: Report) => {
  if (!current.minutes) return "Nothing logged in this period yet. Log an activity and your report fills in.";
  if (!previous.minutes) return `${plural(current.minutes, "active minute")} across ${plural(current.sessions, "session")}.`;
  const change = Math.round(((current.minutes - previous.minutes) / previous.minutes) * 100);
  const trend = change === 0 ? "level with" : change > 0 ? `up ${change}% on` : `down ${-change}% on`;
  return `${plural(current.minutes, "active minute")} across ${plural(current.sessions, "session")}, ${trend} the ${days} days before.`;
};

const rangeOf = ({ from, to }: { from: string; to: string }) => (from === to ? shortDay(from) : `${shortDay(from)} to ${shortDay(to)}`);

function Figure({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="border-t py-5 first:border-0 first:pt-0 last:pb-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold">{value}</dd>
      <dd className="mt-1 text-[15px] text-muted-foreground">{note}</dd>
    </div>
  );
}

function ReportBody({ report }: { report: Report }) {
  const { series, byType, engagement, recommendations, community, consistency, days } = report;
  const longest = byType[0]?.minutes ?? 1;
  const rows = [
    { label: "Minutes a week", you: number(engagement.weeklyMinutes), everyone: number(community.weeklyMinutes) },
    { label: "Sessions a week", you: number(engagement.weeklySessions), everyone: number(community.weeklySessions) },
    { label: "Consistency", you: `${consistency}%`, everyone: `${community.consistency}%` },
    { label: "Suggestions completed", you: `${recommendations.completeRate}%`, everyone: `${community.completeRate}%` },
  ];

  return (
    <div className="grid gap-5 lg:gap-6">
      <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:gap-6">
        <section className="min-w-0 rounded-3xl border bg-card p-6 sm:p-8">
          <h2 className="text-xl font-semibold">Active minutes {days === 90 ? "per week" : "per day"}</h2>
          <Bars
            className="mt-12"
            unit="min"
            caption={`Active minutes from ${shortDay(report.from)} to ${shortDay(report.to)}`}
            every={days === 7 ? 1 : days === 30 ? 7 : 4}
            bars={series.map((item) => ({ key: item.from, label: shortDay(item.from), title: rangeOf(item), value: item.minutes }))}
          />
          <details className="mt-6">
            <summary className="w-max cursor-pointer font-medium underline underline-offset-4">View as a table</summary>
            <div className="mt-4 max-h-72 overflow-y-auto">
              <table className="w-full text-left tabular-nums">
                <thead>
                  <tr>
                    <th className="py-2 font-semibold">Date</th>
                    <th className="py-2 text-right font-semibold">Minutes</th>
                    <th className="py-2 text-right font-semibold">Calories</th>
                  </tr>
                </thead>
                <tbody>
                  {series.map((item) => (
                    <tr key={item.from} className="border-t">
                      <td className="py-2">{rangeOf(item)}</td>
                      <td className="py-2 text-right">{number(item.minutes)}</td>
                      <td className="py-2 text-right">{number(item.calories)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>
        <section className="rounded-3xl bg-blue p-6 text-cream sm:p-8">
          <h2 className="text-xl font-semibold">Consistency</h2>
          <p className="mt-4 text-6xl font-semibold">{consistency}%</p>
          <p className="mt-4 leading-relaxed text-cream/85">
            Active on {plural(engagement.activeDays, "day")} out of {engagement.span}. Five active days a week scores 100%.
          </p>
          <div className="mt-8 border-t border-cream/25 pt-6">
            <p className="text-3xl font-semibold">
              {engagement.challengesCompleted} of {engagement.challengesJoined}
            </p>
            <p className="mt-1 text-cream/85">joined challenges finished</p>
          </div>
        </section>
      </div>
      <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
        <section className="rounded-3xl border bg-card p-6 sm:p-8">
          <h2 className="mb-6 text-xl font-semibold">Where the minutes went</h2>
          {byType.length ? (
            <ul className="grid gap-4">
              {byType.map(({ type, minutes, sessions }) => (
                <li key={type}>
                  <p className="flex justify-between gap-3">
                    <span className="font-medium">{ACTIVITIES[type].label}</span>
                    <span>
                      {number(minutes)} min <span className="text-muted-foreground">in {sessions}</span>
                    </span>
                  </p>
                  <span className="mt-1.5 block h-3 rounded-r-[4px] bg-orange" style={{ width: `${Math.max(2, (minutes / longest) * 100)}%` }} aria-hidden />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">Your activity mix shows up here.</p>
          )}
        </section>
        <section className="rounded-3xl border bg-card p-6 sm:p-8">
          <h2 className="mb-6 text-xl font-semibold">How suggestions landed</h2>
          <dl>
            <Figure label="Offered" value={number(recommendations.offered)} note="Suggestions made in this period" />
            <Figure label="Taken up" value={`${recommendations.acceptRate}%`} note={`${plural(recommendations.accepted, "suggestion")} accepted or done`} />
            <Figure label="Completed" value={`${recommendations.completeRate}%`} note={`${plural(recommendations.completed, "suggestion")} turned into activity`} />
          </dl>
        </section>
        <section className="rounded-3xl bg-sand p-6 sm:p-8">
          <h2 className="text-xl font-semibold">You and everyone else</h2>
          <p className="mt-1 text-muted-foreground">{plural(community.people, "active member")} in this period</p>
          <table className="mt-5 w-full text-left">
            <thead>
              <tr>
                <th className="sr-only">Measure</th>
                <th className="pb-2 pl-3 text-right font-semibold">You</th>
                <th className="pb-2 pl-3 text-right font-semibold">Average</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ label, you, everyone }) => (
                <tr key={label} className="border-t border-line-strong/40">
                  <th scope="row" className="py-3.5 pr-2 font-normal">
                    {label}
                  </th>
                  <td className="py-3.5 pl-3 text-right text-lg font-semibold tabular-nums">{you}</td>
                  <td className="py-3.5 pl-3 text-right tabular-nums">{everyone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}

export function ReportView() {
  const [days, setDays] = useState<(typeof RANGES)[number]["value"]>("30");
  return (
    <>
      <PageTitle title="Your fitness report" />
      <Choice legend="Period" hideLegend selected={[days]} onPick={setDays} options={[...RANGES]} />
      <Load<Report> path={`/report?days=${days}`} className="mt-6 min-h-[60svh]">
        {(report) => (
          <>
            <p className="my-5 leading-relaxed">{compare(report)}</p>
            <ReportBody report={report} />
          </>
        )}
      </Load>
    </>
  );
}
