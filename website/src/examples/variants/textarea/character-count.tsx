"use client";

import { useState } from "react";

import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

const limit = 160;

export function TextareaCharacterCountExample() {
  const [text, setText] = useState("Handmade ceramics from a small studio by the harbor.");

  return (
    <Field
      className="w-full max-w-sm"
      label="Short description"
      description={`Shown in search results. ${limit} characters at most.`}
      error={text.length > limit ? `Remove ${text.length - limit} characters.` : undefined}
      action={
        <span className="text-xs tabular-nums text-muted-foreground">
          {text.length} / {limit}
        </span>
      }
    >
      <Textarea value={text} onChange={(event) => setText(event.target.value)} />
    </Field>
  );
}
