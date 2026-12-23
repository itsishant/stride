"use client";

import { ACTIVITIES, ACTIVITY_TYPES, EXPERIENCES, FOCUSES } from "@/lib/catalog";
import type { User } from "@/lib/types";
import { AvatarPicker } from "./avatar-picker";
import { Choice, optionsOf } from "./choice";
import { Field } from "./field";

export type ProfileDraft = Pick<User, "avatar" | "focus" | "experience" | "likes"> & { weightKg: string };

export const draftOf = ({ avatar, focus, experience, likes, weightKg }: User): ProfileDraft => ({ avatar, focus, experience, likes, weightKg: String(weightKg) });
export const bodyOf = (draft: ProfileDraft) => ({ ...draft, weightKg: draft.weightKg.trim() === "" ? null : Number(draft.weightKg) });

type ProfileFieldsProps = { draft: ProfileDraft; onChange: (draft: ProfileDraft) => void; errors: Record<string, string> };

export function ProfileFields({ draft, onChange, errors }: ProfileFieldsProps) {
  const set = (changes: Partial<ProfileDraft>) => onChange({ ...draft, ...changes });
  return (
    <>
      <AvatarPicker value={draft.avatar} onChange={(avatar) => set({ avatar })} />
      <Choice legend="What are you working towards?" selected={[draft.focus]} onPick={(focus) => set({ focus })} options={optionsOf(FOCUSES)} />
      <Choice legend="How active are you now?" selected={[draft.experience]} onPick={(experience) => set({ experience })} options={optionsOf(EXPERIENCES)} />
      <Choice
        legend="What do you enjoy? Pick as many as you like."
        multiple
        selected={draft.likes}
        onPick={(type) => set({ likes: draft.likes.includes(type) ? draft.likes.filter((like) => like !== type) : [...draft.likes, type] })}
        options={ACTIVITY_TYPES.map((value) => ({ value, label: ACTIVITIES[value].label }))}
      />
      <Field
        label="Weight in kg"
        type="number"
        inputMode="decimal"
        min={25}
        max={300}
        className="max-w-sm"
        value={draft.weightKg}
        onChange={(event) => set({ weightKg: event.target.value })}
        error={errors.weightKg}
        hint="Used to work out calories. Only you see it."
      />
    </>
  );
}
