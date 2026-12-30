"use client";

import { useState } from "react";

import { Combobox } from "@/components/ui/combobox";
import { Field } from "@/components/ui/field";

const labels = [
  { value: "bug", label: "Bug" },
  { value: "design", label: "Design" },
  { value: "docs", label: "Documentation" },
  { value: "performance", label: "Performance" },
  { value: "security", label: "Security" },
];

export function ComboboxMultipleExample() {
  const [selected, setSelected] = useState(["bug", "docs"]);

  return (
    <Field
      className="w-full max-w-sm"
      label="Labels"
      description={`${selected.length} of ${labels.length} selected.`}
    >
      <Combobox
        multiple
        name="labels"
        options={labels}
        value={selected}
        onValueChange={setSelected}
        placeholder="Choose labels"
        searchPlaceholder="Search labels"
      />
    </Field>
  );
}
