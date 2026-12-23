"use client";

import type { LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "cn";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FieldProps = ComponentProps<"input"> & { label: string; error?: string; hint?: string; icon?: LucideIcon; action?: ReactNode };

export function Field({ label, error, hint, icon: Icon, action, className, ...props }: FieldProps) {
  const id = useId();
  const note = error ?? hint;
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (error && input.current?.form?.querySelector("[aria-invalid=true]") === input.current) input.current?.focus();
  }, [error]);

  return (
    <div className={className}>
      <Label htmlFor={id} className="mb-2 text-[15px]">
        {label}
      </Label>
      <div className="relative">
        {Icon && <Icon className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />}
        <Input ref={input} id={id} aria-invalid={Boolean(error)} aria-describedby={note ? `${id}-note` : undefined} className={cn(Icon && "pl-12", action && "pr-13")} {...props} />
        {action && <div className="absolute inset-y-0 right-0.5 grid place-items-center">{action}</div>}
      </div>
      {note && (
        <p id={`${id}-note`} role={error ? "alert" : undefined} className={error ? "mt-1.5 text-sm font-medium text-destructive" : "mt-1.5 text-sm text-muted-foreground"}>
          {note}
        </p>
      )}
    </div>
  );
}
