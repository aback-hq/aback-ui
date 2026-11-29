"use client";

import { ColumnChart } from "@/components/ui/column-chart";

/** Example data: two weeks of daily visits and support conversations. */
const visits = [412, 380, 455, 520, 498, 210, 188, 470, 515, 560, 610, 590, 240, 205].map((value, index) => {
  const date = new Date(Date.UTC(2026, 10, 9 + index));
  return {
    label: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
    longLabel: date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }),
    value,
  };
});

const conversations = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, index) => ({
  label,
  values: { answered: [42, 51, 38, 57, 49, 18, 15][index] ?? 0, handedOff: [9, 12, 7, 14, 10, 3, 2][index] ?? 0 },
}));

export function ColumnChartExample() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-12">
      <section aria-labelledby="column-chart-visits" className="flex flex-col gap-4">
        <p id="column-chart-visits" className="text-sm font-semibold text-foreground">
          Daily visits <span className="font-normal text-muted-foreground">(example data)</span>
        </p>
        <ColumnChart
          title="Daily visits, November 9 to 22"
          points={visits}
          periodLabel="Day"
          formatValue={(value) => `${value.toLocaleString("en-US")} visits`}
        />
      </section>
      <section aria-labelledby="column-chart-conversations" className="flex flex-col gap-4">
        <p id="column-chart-conversations" className="text-sm font-semibold text-foreground">
          Conversations by outcome <span className="font-normal text-muted-foreground">(example data)</span>
        </p>
        <ColumnChart
          title="Conversations by outcome, last week"
          points={conversations}
          series={[
            { key: "answered", label: "Answered" },
            { key: "handedOff", label: "Handed off" },
          ]}
          height={140}
          periodLabel="Day"
        />
      </section>
    </div>
  );
}
