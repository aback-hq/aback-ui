"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Field } from "@/components/ui/field";

export function DatePickerFormExample() {
  const [due, setDue] = useState<Date>();
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("due"));
    setError(value ? undefined : "Choose a due date.");
    setSent(value ? `Submitted due=${value}` : "");
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4">
      <Field label="Due date" required error={error}>
        <DatePicker name="due" value={due} onChange={setDue} defaultMonth={new Date(2026, 10, 1)} />
      </Field>
      <Button type="submit" className="self-start">
        Add task
      </Button>
      <p role="status" className="min-h-4 font-mono text-xs text-muted-foreground">
        {sent}
      </p>
    </form>
  );
}
