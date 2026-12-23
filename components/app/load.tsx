"use client";

import useSWR, { type SWRConfiguration } from "swr";
import type { ReactNode } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { api, messageOf } from "@/lib/api";

export const useApi = <T,>(path: string | null, options?: SWRConfiguration<T>) => useSWR<T>(path, (key: string) => api<T>(key), options);

type LoadProps<T> = { path: string; className?: string; children: (data: T) => ReactNode };

export function Load<T>({ path, className, children }: LoadProps<T>) {
  const { data, error, mutate, isValidating } = useApi<T>(path);
  if (data) return children(data);
  if (error) {
    return (
      <div className={cn("grid min-h-44 content-center justify-items-start gap-4 rounded-2xl bg-sand p-6", className)}>
        <p>{messageOf(error)}</p>
        <Button variant="outline" disabled={isValidating} onClick={() => mutate()}>
          Try again
        </Button>
      </div>
    );
  }
  return <Skeleton className={cn("min-h-44 rounded-2xl", className)} aria-label="Loading" />;
}
