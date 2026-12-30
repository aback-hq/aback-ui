"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";

const columns = ["Name", "Email", "Last active"];

export function CheckboxSelectAllExample() {
  const [chosen, setChosen] = useState(["Name"]);
  const all = chosen.length === columns.length;

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-3 text-sm font-medium text-foreground">Columns to export</legend>
      <Field orientation="horizontal" label="All columns">
        <Checkbox
          checked={all || (chosen.length > 0 && "indeterminate")}
          onCheckedChange={() => setChosen(all ? [] : columns)}
        />
      </Field>
      {columns.map((column) => (
        <Field key={column} orientation="horizontal" label={column} className="pl-6">
          <Checkbox
            checked={chosen.includes(column)}
            onCheckedChange={(checked) =>
              setChosen(checked ? [...chosen, column] : chosen.filter((item) => item !== column))
            }
          />
        </Field>
      ))}
    </fieldset>
  );
}
