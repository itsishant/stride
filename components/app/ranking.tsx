import { cn } from "cn";
import { soFar } from "@/lib/format";
import type { Ranked } from "@/lib/types";
import { Avatar } from "./avatar";

export function Ranking({ rows, unit }: { rows: (Ranked & { score: number })[]; unit: string }) {
  return (
    <ol className="grid gap-1">
      {rows.map(({ rank, name, avatar, you, score }, index) => (
        <li key={index} className={cn("flex items-center gap-3 rounded-full py-1.5 pr-5 pl-3", you && "bg-peach")}>
          <span className="w-6 text-center font-semibold tabular-nums">{rank}</span>
          <Avatar id={avatar} />
          <span className="min-w-0 flex-1 truncate font-medium">{you ? "You" : name}</span>
          <span className="shrink-0 tabular-nums">
            {soFar(score)} {unit}
          </span>
        </li>
      ))}
    </ol>
  );
}
