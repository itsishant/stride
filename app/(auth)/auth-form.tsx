"use client";

import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Field } from "@/components/app/field";
import { Button } from "@/components/ui/button";
import { api, fieldsOf, messageOf, openFresh } from "@/lib/api";
import { deviceTimezone } from "@/lib/format";

const COPY = {
  login: { title: "Welcome back", intro: "Log in to pick up where you left off.", action: "Log in" },
  register: { title: "Create your account", intro: "It takes about a minute. All you need is an email.", action: "Create account" },
};
const TABS = [
  { mode: "login", href: "/login", label: "Log in" },
  { mode: "register", href: "/register", label: "Create account" },
];

const passwordHint = ({ length }: string) => (length >= 8 ? "Long enough" : `At least 8 characters, ${8 - length} to go`);

let typedEmail = "";
const keepEmail = (email: string) => {
  typedEmail = email;
};

export function AuthForm({ mode, next = "/today" }: { mode: keyof typeof COPY; next?: string }) {
  const [values, setValues] = useState({ name: "", email: typedEmail, password: "" });
  const [shown, setShown] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState("");
  const [busy, setBusy] = useState(false);
  const copy = COPY[mode];
  const isNew = mode === "register";
  const bind = (key: keyof typeof values) => ({
    name: key,
    value: values[key],
    error: errors[key],
    onChange: ({ target }: { target: { value: string } }) => {
      setValues({ ...values, [key]: target.value });
      if (key === "email") keepEmail(target.value);
    },
  });

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    setFailure("");
    try {
      const { email, password, name } = values;
      await api(`/auth/${mode}`, "POST", isNew ? { name, email, password, timezone: deviceTimezone() } : { email, password });
      openFresh(isNew ? "/welcome" : next);
    } catch (error) {
      const fields = fieldsOf(error);
      setErrors(fields);
      if (!Object.keys(fields).length) setFailure(messageOf(error));
      setBusy(false);
    }
  };

  return (
    <>
      <nav aria-label="Account" className="grid grid-cols-2 rounded-full bg-sand p-1">
        {TABS.map((tab) => (
          <Link
            key={tab.mode}
            href={next === "/today" ? tab.href : `${tab.href}?next=${next}`}
            replace
            aria-current={tab.mode === mode ? "page" : undefined}
            className="rounded-full py-2.5 text-center text-[15px] font-semibold text-muted-foreground transition-colors hover:text-ink aria-[current=page]:bg-paper aria-[current=page]:text-ink aria-[current=page]:shadow-sm"
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <h1 className="display mt-9 text-[clamp(1.7rem,2.5vw,2.1rem)] text-balance">{copy.title}</h1>
      <p className="mt-2.5 text-muted-foreground">{copy.intro}</p>
      <form method="post" onSubmit={submit} noValidate className="mt-7 grid gap-4.5">
        {isNew && <Field label="Name" icon={UserRound} autoComplete="name" placeholder="Your full name" {...bind("name")} />}
        <Field label="Email" icon={Mail} type="email" placeholder="you@example.com" inputMode="email" autoComplete="email" {...bind("email")} />
        <Field
          label="Password"
          icon={LockKeyhole}
          placeholder={isNew ? "Choose a password" : "Your password"}
          type={shown ? "text" : "password"}
          autoComplete={isNew ? "new-password" : "current-password"}
          hint={isNew ? passwordHint(values.password) : undefined}
          action={
            <Button variant="ghost" size="icon" aria-pressed={shown} aria-label="Show password" onClick={() => setShown(!shown)}>
              {shown ? <EyeOff /> : <Eye />}
            </Button>
          }
          {...bind("password")}
        />
        {failure && (
          <p role="alert" className="font-medium text-destructive">
            {failure}
          </p>
        )}
        <Button type="submit" size="lg" disabled={busy} className="mt-2">
          {copy.action}
        </Button>
      </form>
    </>
  );
}
