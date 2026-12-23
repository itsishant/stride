"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { AvatarPicker } from "@/components/app/avatar-picker";
import { Choice, optionsOf } from "@/components/app/choice";
import { Field } from "@/components/app/field";
import { Load } from "@/components/app/load";
import { bodyOf, draftOf, type ProfileDraft } from "@/components/app/profile-fields";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { api, fieldsOf, messageOf, openFresh } from "@/lib/api";
import { ACTIVITIES, ACTIVITY_TYPES, EXPERIENCES, FOCUSES } from "@/lib/catalog";
import type { Goal, User } from "@/lib/types";

const TARGETS = [
  { value: "75", label: "75 minutes" },
  { value: "150", label: "150 minutes" },
  { value: "240", label: "240 minutes" },
];

const STEPS = [
  { key: "avatar", title: "Pick your avatar", hint: "This is how others see you on the leaderboard." },
  { key: "focus", title: "What are you working towards?", hint: "Pick the one that matters most right now." },
  { key: "experience", title: "How active are you now?", hint: "Your first suggestions start from here." },
  { key: "likes", title: "What do you enjoy?", hint: "Pick as many as you like." },
  { key: "weight", title: "What is your weight?", hint: "Used to work out calories. Only you see it." },
  { key: "target", title: "Set your weekly target", hint: "You can change it any time." },
] as const;

const saveTarget = async (target: number) => {
  const { items } = await api<{ items: Goal[] }>("/goals");
  const existing = items.find((goal) => goal.metric === "minutes" && goal.period === "week");
  if (existing) await api(`/goals/${existing._id}`, "PATCH", { target });
  else await api("/goals", "POST", { metric: "minutes", period: "week", target });
};

function WelcomeForm({ user }: { user: User }) {
  const [draft, setDraft] = useState(() => draftOf(user));
  const [target, setTarget] = useState("150");
  const [index, setIndex] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const shownIndex = useRef(0);
  const { key, title, hint } = STEPS[index];
  const isLast = index === STEPS.length - 1;
  const set = (changes: Partial<ProfileDraft>) => setDraft({ ...draft, ...changes });

  useEffect(() => {
    if (shownIndex.current !== index) heading.current?.focus();
    shownIndex.current = index;
  }, [index]);

  const goBack = () => {
    setErrors({});
    setIndex(index - 1);
  };

  const next = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setErrors({});
    try {
      await api("/me", "PATCH", bodyOf(draft));
      if (isLast) {
        await saveTarget(Number(target));
        await api("/me", "PATCH", { onboarded: true });
        openFresh("/today");
        return;
      }
      setIndex(index + 1);
    } catch (error) {
      const fields = fieldsOf(error);
      setErrors(fields);
      if (!fields.weightKg) toast.error(messageOf(error));
    }
    setBusy(false);
  };

  return (
    <form onSubmit={next} noValidate className="mx-auto w-full max-w-xl text-center">
      <div role="progressbar" aria-label="Setup progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(((index + 1) / STEPS.length) * 100)} className="mx-auto h-1.5 w-40 overflow-hidden rounded-full bg-sand">
        <div className="h-full rounded-full bg-orange transition-[width] duration-500" style={{ width: `${((index + 1) / STEPS.length) * 100}%` }} />
      </div>
      <div key={key} className="animate-in duration-500 fade-in slide-in-from-bottom-4">
        {index === 0 && <p className="mt-8 font-medium">Hello, {user.name.split(" ")[0]}</p>}
        <h1 ref={heading} tabIndex={-1} className={cn("display text-[clamp(1.7rem,3.4vw,2.5rem)] text-balance outline-none", index === 0 ? "mt-2" : "mt-8")}>
          {title}
        </h1>
        <p className="mt-3 text-muted-foreground">{hint}</p>
        <div className="mt-8">
          {key === "avatar" && (
            <div className="mx-auto max-w-sm">
              <AvatarPicker hideLegend value={draft.avatar} onChange={(avatar) => set({ avatar })} />
            </div>
          )}
          {key === "focus" && (
            <Choice legend={title} hideLegend selected={[draft.focus]} onPick={(focus) => set({ focus })} options={optionsOf(FOCUSES)} className="grid sm:grid-cols-2" optionClassName="min-h-14 rounded-xl bg-card" />
          )}
          {key === "experience" && (
            <Choice legend={title} hideLegend selected={[draft.experience]} onPick={(experience) => set({ experience })} options={optionsOf(EXPERIENCES)} className="grid sm:grid-cols-3" optionClassName="min-h-14 rounded-xl bg-card" />
          )}
          {key === "likes" && (
            <Choice
              legend={title}
              hideLegend
              multiple
              selected={draft.likes}
              onPick={(type) => set({ likes: draft.likes.includes(type) ? draft.likes.filter((like) => like !== type) : [...draft.likes, type] })}
              options={ACTIVITY_TYPES.map((value) => ({ value, label: ACTIVITIES[value].label }))}
              className="justify-center"
              optionClassName="bg-card"
            />
          )}
          {key === "weight" && (
            <Field
              label="Weight in kg"
              type="number"
              inputMode="decimal"
              min={25}
              max={300}
              className="mx-auto max-w-56 text-left"
              value={draft.weightKg}
              onChange={(event) => set({ weightKg: event.target.value })}
              error={errors.weightKg}
            />
          )}
          {key === "target" && (
            <Choice legend={title} hideLegend selected={[target]} onPick={setTarget} options={TARGETS} className="grid sm:grid-cols-3" optionClassName="min-h-14 rounded-xl bg-card" />
          )}
        </div>
      </div>
      <div className="mt-9 flex justify-center gap-3">
        {index > 0 && (
          <Button variant="outline" size="lg" disabled={busy} onClick={goBack}>
            Back
          </Button>
        )}
        <Button type="submit" size="lg" aria-disabled={busy} className="min-w-36">
          {isLast ? "Start moving" : "Continue"}
        </Button>
      </div>
    </form>
  );
}

function Onboarded() {
  const router = useRouter();
  useEffect(() => router.replace("/today"), [router]);
  return null;
}

export function Welcome() {
  return (
    <div className="flex min-h-svh flex-col px-5 py-6 sm:px-8">
      <header className="mx-auto">
        <Logo />
      </header>
      <main className="grid flex-1 items-center py-10">
        <Load<{ user: User }> path="/me" className="mx-auto min-h-96 w-full max-w-xl">
          {({ user }) => (user.onboarded ? <Onboarded /> : <WelcomeForm user={user} />)}
        </Load>
      </main>
    </div>
  );
}
