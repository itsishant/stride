import type { ReactNode } from "react";

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 sm:mb-8">
      <h1 className="display text-[clamp(1.8rem,3.6vw,2.8rem)] text-balance">{title}</h1>
      {children && <div className="mt-2.5 max-w-[60ch] leading-relaxed">{children}</div>}
    </div>
  );
}
