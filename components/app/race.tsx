import { cn } from "cn";
import { number } from "@/lib/format";
import type { Leaderboard } from "@/lib/types";
import { Avatar } from "./avatar";

const LANES = 6;

export function Race({ items }: Pick<Leaderboard, "items">) {
  const rows = items.filter((row, index) => index < LANES || row.you);
  const best = Math.max(1, ...rows.map((row) => row.points));
  return (
    <ol>
      {rows.map(({ rank, name, avatar, you, points }, index) => (
        <li
          key={index}
          className={cn("grid grid-cols-[1fr_auto] items-center gap-x-4 border-t-2 border-cream/55 px-5 py-2 last:border-b-2 sm:grid-cols-[11rem_1fr_5.5rem] sm:px-9", you && "bg-cream/30")}
        >
          <span className="flex min-w-0 items-baseline gap-3 font-semibold">
            <span className="display w-6 shrink-0 text-xl">{rank}</span>
            <span className="truncate">{you ? "You" : name}</span>
          </span>
          <span className="relative h-12 border-r-4 border-dashed border-cream max-sm:col-span-2 max-sm:row-start-2">
            <span className="absolute top-0.5 w-11 -translate-x-full transition-[left] duration-700" style={{ left: `max(2.75rem, ${(points / best) * 100}%)` }}>
              <Avatar id={avatar} className={cn("size-11 ring-2", you ? "ring-ink" : "ring-cream")} />
            </span>
          </span>
          <span className="text-right font-semibold tabular-nums">{number(points)} pts</span>
        </li>
      ))}
    </ol>
  );
}
