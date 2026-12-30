"use client";

import { useState } from "react";

import { Combobox } from "@/components/ui/combobox";
import { Field } from "@/components/ui/field";

const teams = [
  { value: "billing", label: "Billing" },
  { value: "platform", label: "Platform" },
  { value: "support", label: "Support" },
];

export function ComboboxClearableExample() {
  const [team, setTeam] = useState("support");

  return (
    <Field
      className="w-full max-w-sm"
      label="Assigned team"
      description={team ? "Open the list to remove the team." : "Nobody is assigned."}
    >
      <Combobox
        clearable
        clearLabel="Remove team"
        options={teams}
        value={team}
        onValueChange={setTeam}
        placeholder="Unassigned"
      />
    </Field>
  );
}
