"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { api, messageOf } from "@/lib/api";
import { ACTIVITIES, INTENSITIES } from "@/lib/catalog";
import type { Recommendation, Recommendations } from "@/lib/types";
import { Load, useApi } from "./load";
import { useLog } from "./log-dialog";

const STATES = {
  new: "Three easy ways to begin.",
  restart: "Welcome back. These ease you in.",
  recover: "You have worked hard lately, so today is lighter.",
  steady: "You are holding a steady rhythm.",
  build: "You have room to do a little more.",
};

type SuggestionProps = { item: Recommendation; onAnswer: (answer: "accept" | "dismiss") => void; busy: boolean };

const planOf = ({ minutes, intensity }: Recommendation) => `${minutes} minutes, ${INTENSITIES[intensity].toLowerCase()}`;

function Actions({ item, onAnswer, busy }: SuggestionProps) {
  const log = useLog();
  if (item.status === "completed") {
    return (
      <p className="flex min-h-9 items-center gap-2 font-semibold">
        <Check className="size-5 text-rust" aria-hidden /> Done today
      </p>
    );
  }
  if (item.status === "accepted") {
    return (
      <Button size="sm" onClick={() => log({ type: item.type, intensity: item.intensity, minutes: item.minutes })}>
        Log it for {item.points} points
      </Button>
    );
  }
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={busy} onClick={() => onAnswer("accept")}>
        I&apos;ll do this
      </Button>
      <Button size="sm" variant="ghost" disabled={busy} onClick={() => onAnswer("dismiss")} aria-label={`Not today: ${ACTIVITIES[item.type].label}`}>
        <X /> Not today
      </Button>
    </div>
  );
}

function LeadSuggestion(props: SuggestionProps) {
  const { item } = props;
  const { icon: Icon, label } = ACTIVITIES[item.type];
  return (
    <li className="relative overflow-hidden rounded-3xl bg-peach p-6 sm:p-9">
      <Icon className="absolute -right-6 -bottom-8 size-44 text-orange/35 sm:size-60" strokeWidth={1.25} aria-hidden />
      <div className="relative">
        <h3 className="display text-[clamp(2rem,4.4vw,3.6rem)]">{label}</h3>
        <p className="mt-2 text-lg font-semibold">
          {planOf(item)}, {item.match}% match
        </p>
        <p className="mt-2 mb-7 max-w-[34ch] leading-relaxed">{item.reason}</p>
        <Actions {...props} />
      </div>
    </li>
  );
}

function Suggestion(props: SuggestionProps) {
  const { item } = props;
  return (
    <li className="border-t border-input/60 py-5">
      <div className="flex items-baseline justify-between gap-x-4 max-[359px]:flex-col">
        <h3 className="text-xl font-semibold">{ACTIVITIES[item.type].label}</h3>
        <p className="shrink-0 text-sm text-muted-foreground">{item.match}% match</p>
      </div>
      <p className="mt-0.5">{planOf(item)}</p>
      <p className="mt-1 mb-3 text-muted-foreground">{item.reason}</p>
      <Actions {...props} />
    </li>
  );
}

export function Suggestions() {
  const { mutate } = useApi<Recommendations>("/recommendations");
  const [busy, setBusy] = useState(false);

  const answer = async (id: string, choice: "accept" | "dismiss") => {
    setBusy(true);
    try {
      await mutate(await api<Recommendations>(`/recommendations/${id}/${choice}`, "POST"), { revalidate: false });
    } catch (error) {
      toast.error(messageOf(error));
      await mutate();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Load<Recommendations> path="/recommendations" className="min-h-96 rounded-3xl">
      {({ analysis, items: [lead, ...rest] }) => (
        <section>
          <h2 className="text-2xl font-semibold">Suggested for today</h2>
          <p className="mt-1 mb-6 text-muted-foreground">{STATES[analysis.state]}</p>
          {lead ? (
            <ul className={cn("grid gap-x-12 gap-y-6", rest.length > 0 && "lg:grid-cols-[1.35fr_1fr]")}>
              <LeadSuggestion key={lead._id} item={lead} busy={busy} onAnswer={(choice) => answer(lead._id, choice)} />
              {rest.length > 0 && (
                <li className="self-center">
                  <ul>
                    {rest.map((item) => (
                      <Suggestion key={item._id} item={item} busy={busy} onAnswer={(choice) => answer(item._id, choice)} />
                    ))}
                  </ul>
                </li>
              )}
            </ul>
          ) : (
            <p>You have been through every suggestion for today. Fresh ones arrive tomorrow.</p>
          )}
        </section>
      )}
    </Load>
  );
}
