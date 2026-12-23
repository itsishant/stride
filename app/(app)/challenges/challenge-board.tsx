"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { Load } from "@/components/app/load";
import { Meter } from "@/components/app/meter";
import { PageTitle } from "@/components/app/page-title";
import { Ranking } from "@/components/app/ranking";
import { celebrate } from "@/components/app/rewards";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { api, messageOf, refreshAll } from "@/lib/api";
import { number, plural, shortDay, soFar } from "@/lib/format";
import type { Challenge, Challenges, Rewards, Standings } from "@/lib/types";

function StandingsDialog({ challenge }: { challenge: Challenge }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline">Standings</Button>} />
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto p-6 text-base sm:max-w-md sm:p-8">
        <DialogTitle className="display text-3xl">{challenge.name}</DialogTitle>
        <DialogDescription className="text-base">{challenge.detail}</DialogDescription>
        <Load<Standings> path={`/challenges/${challenge.id}/standings`}>
          {({ items }) =>
            items.length ? (
              <Ranking rows={items.map((row) => ({ ...row, score: row.progress }))} unit={challenge.unit} />
            ) : (
              <p>Nobody has joined yet. Join and you lead it.</p>
            )
          }
        </Load>
      </DialogContent>
    </Dialog>
  );
}

function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const [busy, setBusy] = useState(false);
  const { id, name, detail, joined, completed, progress, target, unit, points, people, daysLeft, personal } = challenge;

  const act = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
      await refreshAll();
    } catch (error) {
      toast.error(messageOf(error));
    } finally {
      setBusy(false);
    }
  };
  const join = () =>
    act(async () => {
      const { rewards } = await api<{ rewards: Rewards }>(`/challenges/${id}/join`, "POST");
      celebrate(rewards, `Joined ${name}`);
    });
  const leave = () =>
    act(async () => {
      await api(`/challenges/${id}/join`, "DELETE");
      toast.success(`Left ${name}`);
    });

  return (
    <article className={cn("flex flex-col rounded-3xl p-6 sm:p-8", personal ? "bg-blue text-cream md:col-span-2 [&_:focus-visible]:[--ring:var(--cream)]" : "border bg-card md:last:col-span-2")}>
      <div className="flex items-start justify-between gap-4">
        <h2 className={personal ? "display text-[clamp(1.7rem,3vw,2.4rem)]" : "text-2xl font-semibold"}>{name}</h2>
        <p className={cn("shrink-0 rounded-full px-4 py-1.5 font-semibold", personal ? "bg-orange text-ink" : "bg-peach")}>+{points}</p>
      </div>
      <p className={cn("mt-2 max-w-[56ch]", !personal && "text-muted-foreground")}>{detail}</p>
      <div className="mt-auto pt-8">
        <p className="flex flex-wrap justify-between gap-x-4 font-medium">
          <span>
            {soFar(progress)} of {number(target)} {unit}
          </span>
          <span className={cn("font-normal", !personal && "text-muted-foreground")}>{completed ? "Finished" : `${plural(daysLeft, "day")} left`}</span>
        </p>
        <Meter value={progress} max={target} label={`${name} progress`} className={cn("mt-2", personal && "bg-cream/20")} />
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {completed ? (
            <p className="flex min-h-11 items-center gap-2 font-semibold">
              <Check className="size-5" aria-hidden /> {points} points earned
            </p>
          ) : joined ? (
            <Button variant="outline" disabled={busy} onClick={leave} className={cn(personal && "border-cream/50 hover:bg-cream/15 hover:text-cream")}>
              Leave challenge
            </Button>
          ) : (
            <Button disabled={busy} onClick={join}>
              Join challenge
            </Button>
          )}
          {!personal && <StandingsDialog challenge={challenge} />}
          {!personal && <p className="ml-auto text-muted-foreground">{people ? `${plural(people, "person").replace("persons", "people")} in` : "Be the first in"}</p>}
        </div>
      </div>
    </article>
  );
}

export function ChallengeBoard() {
  return (
    <>
      <PageTitle title="Pick something to chase">
        <p>Everything you have already done this week or month counts from the moment you join.</p>
      </PageTitle>
      <Load<Challenges> path="/challenges" className="min-h-[60svh]">
        {({ items, history }) => (
          <>
            <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
              {items.map((challenge) => (
                <ChallengeCard key={challenge.id} challenge={challenge} />
              ))}
              {history.length > 0 && (
                <section className="rounded-3xl bg-sand p-6 sm:p-8">
                  <h2 className="text-2xl font-semibold">Finished</h2>
                  <ul className="mt-4">
                    {history.map((entry) => (
                      <li key={entry._id} className="flex items-baseline justify-between gap-4 border-t border-line-strong/40 py-3 first:border-0">
                        <span>
                          <span className="block font-medium">{entry.name}</span>
                          <span className="text-muted-foreground">
                            {shortDay(entry.startDay)} to {shortDay(entry.endDay)}
                          </span>
                        </span>
                        <span className="font-semibold">+{entry.points}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          </>
        )}
      </Load>
    </>
  );
}
