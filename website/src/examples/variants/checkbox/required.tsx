"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";

export function CheckboxRequiredExample() {
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string>();

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Field orientation="horizontal" label="I have a backup of this data" required error={error}>
        <Checkbox
          checked={agreed}
          onCheckedChange={(checked) => {
            setAgreed(checked === true);
            setError(undefined);
          }}
        />
      </Field>
      <Button
        className="self-start"
        onClick={() => setError(agreed ? undefined : "Confirm that you have a backup to continue.")}
      >
        Continue
      </Button>
    </div>
  );
}
