"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function FieldErrorExample() {
  const [error, setError] = useState<string>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("project") ?? "").trim();
    setError(name ? undefined : "Enter a project name.");
  }

  return (
    <form noValidate onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4">
      <Field label="Project name" required error={error}>
        <Input name="project" placeholder="Quarterly report" />
      </Field>
      <Button type="submit" className="self-start">
        Create project
      </Button>
    </form>
  );
}
