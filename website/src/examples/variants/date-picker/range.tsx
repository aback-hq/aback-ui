"use client";

import { useState } from "react";

import { type DateRange } from "@/components/ui/calendar";
import { DateRangePicker } from "@/components/ui/date-picker";
import { Field } from "@/components/ui/field";

export function DatePickerRangeExample() {
  const [range, setRange] = useState<DateRange>();

  return (
    <Field className="w-full max-w-sm" label="Reporting period">
      <DateRangePicker
        value={range}
        onChange={setRange}
        numberOfMonths={2}
        defaultMonth={new Date(2026, 9, 1)}
        placeholder="First and last day"
      />
    </Field>
  );
}
