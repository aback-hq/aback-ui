"use client";

import { ColumnChart } from "@/components/ui/column-chart";

const points = [
  { label: "Mon", longLabel: "Monday", value: 1240 },
  { label: "Tue", longLabel: "Tuesday", value: 980 },
  { label: "Wed", longLabel: "Wednesday", value: 1510 },
  { label: "Thu", longLabel: "Thursday", value: 1390 },
  { label: "Fri", longLabel: "Friday", value: 2130 },
];

export function ColumnChartCurrencyExample() {
  return (
    <ColumnChart
      className="w-full max-w-lg"
      title="Sales, November 30 to December 4, 2026"
      points={points}
      height={160}
      periodLabel="Day"
      formatValue={(value) => `$${value.toLocaleString("en-US")}`}
      formatTick={(value) => `$${value.toLocaleString("en-US")}`}
    />
  );
}
