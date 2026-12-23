import { ACTIVITIES, ACTIVITY_TYPES } from "@/lib/catalog";

export function Moves() {
  return (
    <section className="py-16 sm:py-22">
      <div className="mx-auto max-w-[1200px] px-5 text-center sm:px-8">
        <h2 className="display text-[clamp(1.75rem,3.2vw,2.7rem)] text-balance">Twelve ways to move</h2>
        <p className="mt-3 text-muted-foreground">Every minute earns points. Harder sessions earn more.</p>
      </div>
      <div className="marquee mt-9">
        <div className="marquee-row">
          {[0, 1, 2, 3].map((copy) => (
            <ul key={copy} aria-hidden={copy > 0 || undefined} className="flex shrink-0 gap-3 pr-3">
              {ACTIVITY_TYPES.map((type) => {
                const { icon: Icon, label } = ACTIVITIES[type];
                return (
                  <li key={type} className="flex items-center gap-2.5 rounded-full bg-sand py-1.5 pr-5 pl-1.5 font-semibold">
                    <span className="grid size-9 place-items-center rounded-full bg-orange">
                      <Icon className="size-4.5" aria-hidden />
                    </span>
                    {label}
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
