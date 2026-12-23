import { AppPreview } from "@/components/landing/app-preview";
import { AskYesterday } from "@/components/landing/ask-yesterday";
import { ChallengeStack } from "@/components/landing/challenge-stack";
import { Journey } from "@/components/landing/journey";
import { Levels } from "@/components/landing/levels";
import { Moves } from "@/components/landing/moves";
import { Questions } from "@/components/landing/questions";
import { Results } from "@/components/landing/results";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { Medal } from "@/components/medal";

const MEDALS = [
  { id: "first-step", name: "First step", hint: "Log your first activity", goal: 1, progress: 1, points: 20, earned: true },
  { id: "streak-7", name: "Full week", hint: "Move 7 days running", goal: 7, progress: 7, points: 70, earned: true },
  { id: "long-haul", name: "Long haul", hint: "Finish one 60-minute session", goal: 60, progress: 60, points: 40, earned: true },
  { id: "all-rounder", name: "All-rounder", hint: "Try 5 different activities", goal: 5, progress: 5, points: 60, earned: true },
  { id: "challenger", name: "Challenger", hint: "Finish a challenge", goal: 1, progress: 1, points: 50, earned: true },
  { id: "marathon", name: "Marathon total", hint: "Cover 42 km in total", goal: 42, progress: 29, points: 120, earned: false },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <Journey />
        <Moves />
        <AppPreview />
        <AskYesterday />
        <ChallengeStack />
        <Levels />
        <section id="medals" className="scroll-mt-20 mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-22">
          <div className="text-center">
            <h2 className="display text-[clamp(1.75rem,3.2vw,2.7rem)] text-balance">Medals with some weight</h2>
            <p className="mt-3 text-muted-foreground">Twelve to earn. Press one to read the back.</p>
          </div>
          <div className="mx-auto mt-9 grid max-w-4xl grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {MEDALS.map((badge, index) => (
              <Medal key={badge.id} badge={badge} tone={index} />
            ))}
          </div>
        </section>
        <Results />
        <Questions />
      </main>
      <SiteFooter />
    </>
  );
}
