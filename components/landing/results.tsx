"use client";

import { Bars } from "@/components/app/bars";

const WEEKS = [60, 75, 70, 95, 110, 105, 130, 150];
const ROWS = [
  { label: "Consistency", you: "86%", everyone: "71%" },
  { label: "Minutes a week", you: "150", everyone: "118" },
  { label: "Suggestions completed", you: "64%", everyone: "52%" },
];

export function Results() {
  return (
    <section id="results" className="mx-auto max-w-[1200px] scroll-mt-20 px-5 py-16 sm:px-8 sm:py-22">
      <div className="text-center">
        <h2 className="display text-[clamp(1.75rem,3.2vw,2.7rem)] text-balance">Results you can check</h2>
        <p className="mt-3 text-muted-foreground">Your report shows the trend and how you compare. These are sample numbers.</p>
      </div>
      <div className="mt-9 grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        <div className="rounded-3xl border bg-card p-5 sm:p-7">
          <h3 className="font-semibold">Active minutes per week</h3>
          <Bars
            className="mt-9"
            unit="min"
            caption="Active minutes over eight sample weeks"
            bars={WEEKS.map((value, index) => ({ key: String(index), label: `W${index + 1}`, title: `Week ${index + 1}`, value }))}
          />
        </div>
        <div className="flex flex-col rounded-3xl bg-blue p-5 text-cream sm:p-7">
          <h3 className="font-semibold">You and everyone else</h3>
          <table className="mt-auto w-full pt-8 text-left">
            <thead>
              <tr className="text-sm">
                <th className="sr-only">Measure</th>
                <th className="pt-8 pb-2 text-right font-medium">You</th>
                <th className="pt-8 pb-2 pl-4 text-right font-medium">Average</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map(({ label, you, everyone }) => (
                <tr key={label} className="border-t border-cream/25">
                  <th scope="row" className="py-4 pr-2 font-normal">
                    {label}
                  </th>
                  <td className="py-4 text-right text-xl font-semibold tabular-nums">{you}</td>
                  <td className="py-4 pl-4 text-right tabular-nums">{everyone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
