"use client";

import { useId, type ReactNode } from "react";
import { cn } from "cn";

type Option<T extends string> = { value: T; label: ReactNode };
type ChoiceProps<T extends string> = {
  legend: string;
  hideLegend?: boolean;
  options: Option<T>[];
  selected: readonly T[];
  onPick: (value: T) => void;
  multiple?: boolean;
  className?: string;
  optionClassName?: string;
  error?: string;
};

export function Choice<T extends string>({ legend, hideLegend, options, selected, onPick, multiple, className, optionClassName, error }: ChoiceProps<T>) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className={hideLegend ? "sr-only" : "mb-2 text-[15px] font-medium"}>{legend}</legend>
      <div className={cn("flex flex-wrap gap-2", className)}>
        {options.map(({ value, label }) => (
          <label
            key={value}
            className={cn(
              "relative flex min-h-11 items-center justify-center rounded-full border border-input px-4 text-[15px] font-medium transition-colors hover:bg-sand has-checked:border-orange has-checked:bg-orange has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue",
              optionClassName,
            )}
          >
            <input
              type={multiple ? "checkbox" : "radio"}
              name={name}
              value={value}
              checked={selected.includes(value)}
              onChange={() => onPick(value)}
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
      {error && <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">{error}</p>}
    </fieldset>
  );
}

export const optionsOf = <T extends string>(labels: Record<T, string>) =>
  (Object.entries(labels) as [T, string][]).map(([value, label]) => ({ value, label }));
