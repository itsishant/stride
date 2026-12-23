import { cn } from "cn";

const CARDS = [
  { name: "Move 150", detail: "Reach 150 active minutes in a week.", points: 100, tone: "bg-orange text-ink", pill: "bg-ink text-cream" },
  { name: "Five-day week", detail: "Be active on five different days.", points: 100, tone: "bg-peach text-ink", pill: "bg-ink text-cream" },
  { name: "20 km week", detail: "Walk, run, ride or swim 20 kilometres.", points: 120, tone: "bg-blue text-cream", pill: "bg-orange text-ink" },
  { name: "Twenty active days", detail: "Be active on twenty days in one month.", points: 400, tone: "bg-ink text-cream", pill: "bg-orange text-ink" },
  { name: "Your stretch week", detail: "A target just above your own four-week average.", points: 150, tone: "bg-orange text-ink", pill: "bg-ink text-cream" },
];

export function ChallengeStack() {
  return (
    <section id="challenges" className="mx-auto grid max-w-[1200px] scroll-mt-20 gap-10 px-5 py-16 sm:px-8 sm:py-22 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
      <div className="self-start lg:sticky lg:top-32">
        <h2 className="display text-[clamp(1.75rem,3.2vw,2.7rem)] text-balance">Something to chase every week</h2>
        <p className="mt-3 max-w-[40ch] leading-relaxed text-muted-foreground">
          Join any time. What you have already done this week counts straight away.
        </p>
      </div>
      <ol className="grid gap-6">
        {CARDS.map(({ name, detail, points, tone, pill }, index) => (
          <li key={name} className="sticky" style={{ top: `calc(6rem + ${index * 1.1}rem)` }}>
            <article className={cn("flex min-h-52 flex-col justify-between rounded-3xl p-6 sm:min-h-60 sm:p-7", tone)}>
              <p className={cn("self-end rounded-full px-3.5 py-1 text-sm font-semibold", pill)}>+{points} points</p>
              <div>
                <h3 className="display text-[clamp(1.5rem,2.6vw,2.1rem)] text-balance">{name}</h3>
                <p className="mt-2 max-w-[44ch]">{detail}</p>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
