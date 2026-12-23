"use client";

import { createContext, useContext, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { api, fieldsOf, messageOf, refreshAll } from "@/lib/api";
import { ACTIVITIES, ACTIVITY_TYPES, INTENSITIES, POINTS_PER_MINUTE, POINTS_PER_REP } from "@/lib/catalog";
import { shiftDay } from "@/lib/format";
import type { Activity, ActivityInput, Progress, Rewards } from "@/lib/types";
import { Choice, optionsOf } from "./choice";
import { Field } from "./field";
import { Load } from "./load";
import { celebrate } from "./rewards";

type Draft = Partial<ActivityInput> & { _id?: string };
const LogContext = createContext<(draft?: Draft) => void>(() => {});
export const useLog = () => useContext(LogContext);

const QUICK_MINUTES = [15, 30, 45, 60];
const toNumber = (value: string) => (value.trim() === "" ? undefined : Number(value));

function LogForm({ draft, today, onDone }: { draft: Draft; today: string; onDone: () => void }) {
  const [type, setType] = useState(draft.type ?? "walking");
  const [intensity, setIntensity] = useState(draft.intensity ?? "moderate");
  const [minutes, setMinutes] = useState(String(draft.minutes ?? 30));
  const [distance, setDistance] = useState(draft.distanceKm ? String(draft.distanceKm) : "");
  const [steps, setSteps] = useState(draft.steps ? String(draft.steps) : "");
  const [day, setDay] = useState(draft.day ?? today);
  const [note, setNote] = useState(draft.note ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const info = ACTIVITIES[type];
  const points = Math.round((Number(minutes) || 0) * POINTS_PER_MINUTE[intensity]) + ("reps" in info ? (draft.reps ?? 0) * POINTS_PER_REP : 0);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setFailure("");
    const body = {
      type,
      intensity,
      minutes: toNumber(minutes),
      distanceKm: info.distance ? toNumber(distance) : undefined,
      steps: info.steps ? toNumber(steps) : undefined,
      day,
      note,
    };
    try {
      const { rewards } = await api<{ activity: Activity; rewards: Rewards }>(
        draft._id ? `/activities/${draft._id}` : "/activities",
        draft._id ? "PUT" : "POST",
        body,
      );
      celebrate(rewards, draft._id ? "Activity updated" : `${info.label} logged`);
      onDone();
      await refreshAll();
    } catch (error) {
      setErrors(fieldsOf(error));
      if (!Object.keys(fieldsOf(error)).length) setFailure(messageOf(error));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} noValidate className="grid gap-6">
      <Choice
        legend="Activity"
        selected={[type]}
        onPick={setType}
        className="grid grid-cols-3 gap-2 sm:grid-cols-4"
        optionClassName="h-20 flex-col gap-1.5 rounded-lg px-1 text-sm"
        options={ACTIVITY_TYPES.map((value) => {
          const { icon: Icon, label } = ACTIVITIES[value];
          return {
            value,
            label: (
              <>
                <Icon className="size-6" aria-hidden />
                {label}
              </>
            ),
          };
        })}
      />
      <Choice legend="How hard was it?" selected={[intensity]} onPick={setIntensity} options={optionsOf(INTENSITIES)} className="grid grid-cols-3" />
      <div>
        <Field label="Minutes" type="number" inputMode="numeric" min={1} max={600} value={minutes} onChange={(event) => setMinutes(event.target.value)} error={errors.minutes} />
        <div className="mt-2 flex gap-2">
          {QUICK_MINUTES.map((value) => (
            <Button key={value} variant="secondary" size="sm" className="flex-1" onClick={() => setMinutes(String(value))}>
              {value}
            </Button>
          ))}
        </div>
      </div>
      {info.distance && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Distance in km (optional)" type="number" inputMode="decimal" step="0.1" min={0} value={distance} onChange={(event) => setDistance(event.target.value)} error={errors.distanceKm} />
          {info.steps && (
            <Field label="Steps (optional)" type="number" inputMode="numeric" min={0} value={steps} onChange={(event) => setSteps(event.target.value)} error={errors.steps} />
          )}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date" type="date" value={day} max={today} min={draft._id ? undefined : shiftDay(today, -30)} onChange={(event) => setDay(event.target.value)} error={errors.day} />
        <Field label="Note (optional)" maxLength={200} value={note} onChange={(event) => setNote(event.target.value)} error={errors.note} />
      </div>
      {failure && (
        <p role="alert" className="font-medium text-destructive">
          {failure}
        </p>
      )}
      <Button type="submit" size="lg" disabled={busy}>
        {draft._id ? "Save changes" : "Log activity"}
        <span className="font-medium">for {points} points</span>
      </Button>
    </form>
  );
}

export function LogProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>({});
  const [open, setOpen] = useState(false);

  return (
    <LogContext.Provider
      value={(next = {}) => {
        setDraft(next);
        setOpen(true);
      }}
    >
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[calc(100svh-2rem)] gap-6 overflow-y-auto overscroll-contain p-6 text-base sm:max-w-xl sm:p-8">
          <div>
            <DialogTitle className="display text-3xl">{draft._id ? "Edit activity" : "What did you do?"}</DialogTitle>
            <DialogDescription className="mt-2 text-base">Up to 300 activity points count each day.</DialogDescription>
          </div>
          <Load<Progress> path="/progress">{({ today }) => <LogForm draft={draft} today={today} onDone={() => setOpen(false)} />}</Load>
        </DialogContent>
      </Dialog>
    </LogContext.Provider>
  );
}
