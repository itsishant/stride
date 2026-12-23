"use client";

import { Check, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Choice, optionsOf } from "@/components/app/choice";
import { Confirm } from "@/components/app/confirm";
import { Field } from "@/components/app/field";
import { Load } from "@/components/app/load";
import { Meter } from "@/components/app/meter";
import { PageTitle } from "@/components/app/page-title";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, fieldsOf, messageOf, refreshAll } from "@/lib/api";
import { GOAL_METRICS, GOAL_PERIODS, type GoalMetric, type GoalPeriod } from "@/lib/catalog";
import { number, soFar } from "@/lib/format";
import type { Goal } from "@/lib/types";

const METRIC_OPTIONS = (Object.keys(GOAL_METRICS) as GoalMetric[]).map((value) => ({ value, label: GOAL_METRICS[value].label }));

function GoalRow({ goal }: { goal: Goal }) {
  const [editing, setEditing] = useState(false);
  const [target, setTarget] = useState("");
  const [busy, setBusy] = useState(false);
  const { label, unit } = GOAL_METRICS[goal.metric];

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api(`/goals/${goal._id}`, "PATCH", { target: Number(target) });
      toast.success("Target updated");
      setEditing(false);
      await refreshAll();
    } catch (error) {
      toast.error(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className="rounded-2xl border bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold">
            {label}
            {goal.done && <Check className="size-5 text-rust" aria-label="Reached" />}
          </h2>
          <p className="text-muted-foreground">{GOAL_PERIODS[goal.period]}</p>
        </div>
        <Confirm
          trigger={
            <Button variant="ghost" size="icon" aria-label={`Delete goal: ${label}`} className="-mt-2 -mr-2">
              <Trash2 />
            </Button>
          }
          title="Delete this goal?"
          body="Your logged activities stay exactly as they are."
          action="Delete goal"
          onConfirm={async () => {
            await api(`/goals/${goal._id}`, "DELETE");
            toast.success("Goal deleted");
            await refreshAll();
          }}
        />
      </div>
      <p className="mt-6 mb-2 text-lg font-medium">
        {soFar(goal.value)} of {number(goal.target)} {unit}
      </p>
      <Meter value={goal.value} max={goal.target} label={label} />
      {editing ? (
        <form onSubmit={save} noValidate className="mt-5 flex gap-2">
          <Input type="number" inputMode="decimal" min={1} autoFocus aria-label={`New target in ${unit}`} value={target} onChange={(event) => setTarget(event.target.value)} />
          <Button type="submit" disabled={busy} className="h-12">
            Save
          </Button>
          <Button variant="ghost" className="h-12" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </form>
      ) : (
        <Button
          variant="outline"
          size="sm"
          className="mt-5"
          onClick={() => {
            setTarget(String(goal.target));
            setEditing(true);
          }}
        >
          Change target
        </Button>
      )}
    </li>
  );
}

export function GoalBoard() {
  const [metric, setMetric] = useState<GoalMetric>("minutes");
  const [period, setPeriod] = useState<GoalPeriod>("week");
  const [target, setTarget] = useState(String(GOAL_METRICS.minutes.suggested));
  const [error, setError] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const suggest = (nextMetric: GoalMetric, nextPeriod: GoalPeriod) => {
    setMetric(nextMetric);
    setPeriod(nextPeriod);
    setTarget(String(Math.max(1, Math.round(GOAL_METRICS[nextMetric].suggested / (nextPeriod === "day" ? 5 : 1)))));
    setError({});
  };

  const add = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError({});
    try {
      await api("/goals", "POST", { metric, period, target: target.trim() === "" ? undefined : Number(target) });
      toast.success("Goal added");
      await refreshAll();
    } catch (failure) {
      const fields = fieldsOf(failure);
      setError(fields);
      if (!Object.keys(fields).length) toast.error(messageOf(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageTitle title="Set the pace">
        <p>Your first four goals become lanes on the Today track.</p>
      </PageTitle>
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-8">
        <form onSubmit={add} noValidate className="grid gap-6 rounded-3xl bg-sand p-6 sm:p-8">
          <h2 className="text-2xl font-semibold">Add a goal</h2>
          <Choice legend="What to track" selected={[metric]} onPick={(value) => suggest(value, period)} options={METRIC_OPTIONS} error={error.metric} />
          <Choice legend="How often" selected={[period]} onPick={(value) => suggest(metric, value)} options={optionsOf(GOAL_PERIODS)} />
          <Field label={`Target in ${GOAL_METRICS[metric].unit}`} type="number" inputMode="decimal" min={1} value={target} onChange={(event) => setTarget(event.target.value)} error={error.target} />
          <Button type="submit" size="lg" disabled={busy}>
            Add goal
          </Button>
        </form>
        <Load<{ items: Goal[] }> path="/goals" className="min-h-80">
          {({ items }) =>
            items.length ? (
              <ul className="grid gap-5 md:grid-cols-2">
                {items.map((goal) => (
                  <GoalRow key={goal._id} goal={goal} />
                ))}
              </ul>
            ) : (
              <p className="rounded-3xl border border-dashed border-input p-8 text-lg">No goals yet. 150 active minutes a week is a solid place to start.</p>
            )
          }
        </Load>
      </div>
    </>
  );
}
