"use client";

import { useState } from "react";

import { DatePicker } from "@/components/ui/date-picker";
import { Field } from "@/components/ui/field";

export function DatePickerMinMaxExample() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 9));

  return (
    <Field
      className="w-full max-w-sm"
      label="Delivery date"
      description="We deliver from December 7 to December 18, 2026."
    >
      <DatePicker
        value={date}
        onChange={setDate}
        min={new Date(2026, 11, 7)}
        max={new Date(2026, 11, 18)}
        clearable={false}
      />
    </Field>
  );
}
