"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Field } from "@/components/app/field";
import { Load } from "@/components/app/load";
import { PageTitle } from "@/components/app/page-title";
import { ProfileFields, bodyOf, draftOf } from "@/components/app/profile-fields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { api, fieldsOf, messageOf, openFresh, refreshAll } from "@/lib/api";
import { deviceTimezone, sameTimezone } from "@/lib/format";
import type { User } from "@/lib/types";

const useSubmit = (work: () => Promise<void>) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await work();
    } catch (error) {
      setErrors(fieldsOf(error));
      if (!Object.keys(fieldsOf(error)).length) toast.error(messageOf(error));
    } finally {
      setBusy(false);
    }
  };
  return { errors, busy, submit };
};

function ProfileForm({ user }: { user: User }) {
  const [name, setName] = useState(user.name);
  const [draft, setDraft] = useState(() => draftOf(user));
  const { errors, busy, submit } = useSubmit(async () => {
    await api("/me", "PATCH", { ...bodyOf(draft), name });
    toast.success("Profile saved");
    await refreshAll();
  });
  return (
    <form onSubmit={submit} noValidate className="grid gap-8 rounded-3xl border bg-card p-6 sm:p-8">
      <h2 className="text-2xl font-semibold">Profile</h2>
      <Field label="Name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} error={errors.name} />
      <ProfileFields draft={draft} onChange={setDraft} errors={errors} />
      <Button type="submit" disabled={busy} className="justify-self-start">
        Save profile
      </Button>
    </form>
  );
}

function TimezoneCard({ user }: { user: User }) {
  const device = deviceTimezone();
  const { busy, submit } = useSubmit(async () => {
    await api("/me", "PATCH", { timezone: device });
    toast.success("Timezone updated");
    await refreshAll();
  });
  return (
    <form onSubmit={submit} className="rounded-3xl border bg-card p-6 sm:p-8">
      <h2 className="text-2xl font-semibold">Timezone</h2>
      <p className="mt-2">Your day and streak roll over at midnight in {user.timezone.replaceAll("_", " ")}.</p>
      {!sameTimezone(device, user.timezone) && (
        <Button type="submit" variant="outline" disabled={busy} className="mt-5">
          Switch to {device.replaceAll("_", " ")}
        </Button>
      )}
    </form>
  );
}

function PasswordForm({ email }: { email: string }) {
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const { errors, busy, submit } = useSubmit(async () => {
    await api("/me/password", "PUT", { currentPassword, newPassword });
    toast.success("Password changed", { description: "Other devices are now logged out." });
    setCurrent("");
    setNew("");
  });
  return (
    <form onSubmit={submit} noValidate className="grid gap-5 rounded-3xl border bg-card p-6 sm:p-8">
      <h2 className="text-2xl font-semibold">Password</h2>
      <input type="hidden" name="username" autoComplete="username" value={email} />
      <Field label="Current password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrent(event.target.value)} error={errors.currentPassword} />
      <Field label="New password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNew(event.target.value)} error={errors.newPassword} hint="At least 8 characters" />
      <Button type="submit" disabled={busy} className="justify-self-start">
        Change password
      </Button>
    </form>
  );
}

function DeleteAccount() {
  const [password, setPassword] = useState("");
  const { errors, busy, submit } = useSubmit(async () => {
    await api("/me", "DELETE", { password });
    openFresh("/");
  });
  return (
    <section className="rounded-3xl bg-sand p-6 sm:p-8">
      <h2 className="text-2xl font-semibold">Delete account</h2>
      <p className="mt-2">This removes your profile, activities, goals, challenges and badges for good.</p>
      <Dialog>
        <DialogTrigger render={<Button variant="destructive" className="mt-5">Delete my account</Button>} />
        <DialogContent className="p-6 text-base sm:max-w-md sm:p-8">
          <DialogTitle className="text-2xl font-semibold">Delete your account?</DialogTitle>
          <DialogDescription className="text-base">Nothing can be recovered afterwards. Enter your password to confirm.</DialogDescription>
          <form onSubmit={submit} noValidate className="grid gap-5">
            <Field label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
            <Button type="submit" variant="destructive" disabled={busy}>
              Delete everything
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </section>
  );
}

export function SettingsView() {
  return (
    <>
      <PageTitle title="Settings" />
      <Load<{ user: User }> path="/me" className="min-h-[60svh]">
        {({ user }) => (
          <div className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr] lg:gap-6">
            <ProfileForm user={user} />
            <div className="grid gap-5 lg:gap-6">
              <TimezoneCard user={user} />
              <PasswordForm email={user.email} />
              <DeleteAccount />
            </div>
          </div>
        )}
      </Load>
    </>
  );
}
