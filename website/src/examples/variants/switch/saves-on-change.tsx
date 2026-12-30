"use client";

import { useState } from "react";

import { Field } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

export function SwitchSavesOnChangeExample() {
  const [checked, setChecked] = useState(false);
  const [status, setStatus] = useState("");

  async function change(next: boolean) {
    setChecked(next);
    setStatus("Saving");
    await new Promise((resolve) => setTimeout(resolve, 800));
    setStatus("Saved");
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Field
        orientation="horizontal"
        controlPosition="end"
        label="Two-step sign-in"
        description="Ask for a code as well as a password."
      >
        <Switch checked={checked} onCheckedChange={change} />
      </Field>
      <p role="status" className="min-h-4 text-xs text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
