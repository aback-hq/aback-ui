"use client";

import { useState } from "react";
import { IconEye, IconEyeOff } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

export function InputGroupPasswordExample() {
  const [visible, setVisible] = useState(false);

  return (
    <Field className="w-full max-w-xs" label="New password" description="At least 12 characters.">
      {(control) => (
        <InputGroup>
          <InputGroupInput {...control} type={visible ? "text" : "password"} autoComplete="new-password" />
          <InputGroupAddon align="end" variant="inline">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={visible ? "Hide password" : "Show password"}
              onClick={() => setVisible(!visible)}
            >
              {visible ? <IconEyeOff aria-hidden="true" /> : <IconEye aria-hidden="true" />}
            </Button>
          </InputGroupAddon>
        </InputGroup>
      )}
    </Field>
  );
}
