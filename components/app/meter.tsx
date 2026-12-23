import { cn } from "cn";

export function Meter({ value, max, label, className }: { value: number; max: number; label: string; className?: string }) {
  const share = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.min(value, max)}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn("h-3 overflow-hidden rounded-full bg-peach", className)}
    >
      <div className="h-full rounded-full bg-orange transition-[width] duration-700" style={{ width: `${share}%` }} />
    </div>
  );
}
