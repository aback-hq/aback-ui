"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { PasswordInput } from "@/components/ui/password-input";

const MIN_LENGTH = 12;

export function PasswordInputExample() {
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const tooShort = password.length < MIN_LENGTH;

  function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    setSaved(!tooShort);
  }

  return (
    <form onSubmit={submit} noValidate className="flex w-full max-w-sm flex-col gap-5">
      <Field label="Current password">
        <PasswordInput
          name="current-password"
          autoComplete="current-password"
          defaultValue="example-only"
          showLabel="Show current password"
          hideLabel="Hide current password"
        />
      </Field>
      <Field
        label="New password"
        description={`At least ${MIN_LENGTH} characters. A few unrelated words work well.`}
        error={submitted && tooShort ? `Use at least ${MIN_LENGTH} characters.` : undefined}
        required
      >
        <PasswordInput
          name="new-password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setSaved(false);
          }}
          showLabel="Show new password"
          hideLabel="Hide new password"
        />
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit">Change password</Button>
        <p role="status" className="text-sm text-muted-foreground">
          {saved ? "Changed (example only, nothing was sent)." : null}
        </p>
      </div>
    </form>
  );
}
