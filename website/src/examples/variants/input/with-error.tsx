"use client";

import { useState } from "react";

import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function InputWithErrorExample() {
  const [slug, setSlug] = useState("Spring Launch");
  const valid = /^[a-z0-9-]+$/.test(slug);

  return (
    <Field
      className="w-full max-w-sm"
      label="URL slug"
      description="Part of the page address."
      error={valid ? undefined : "Use lowercase letters, numbers, and hyphens only."}
    >
      <Input value={slug} onChange={(event) => setSlug(event.target.value)} spellCheck={false} />
    </Field>
  );
}
