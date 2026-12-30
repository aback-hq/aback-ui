"use client";

import { useState } from "react";

import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export function SwitchRevealsOptionsExample() {
  const [enabled, setEnabled] = useState(true);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4 border border-border p-4">
      <Field
        orientation="horizontal"
        controlPosition="end"
        label="Automatic backups"
        description="Keep a copy of this workspace."
      >
        <Switch checked={enabled} onCheckedChange={setEnabled} />
      </Field>
      {enabled ? (
        <Field label="How often">
          <Select defaultValue="daily">
            <option value="daily">Every day</option>
            <option value="weekly">Every week</option>
          </Select>
        </Field>
      ) : null}
    </div>
  );
}
