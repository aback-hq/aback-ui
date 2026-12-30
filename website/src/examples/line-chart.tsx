"use client";

import { LineChart, Sparkline } from "@/components/ui/line-chart";

/** Example data: four weeks of daily visitors, and the four weeks before. */
const thisPeriod = [
  412, 438, 455, 520, 498, 310, 288, 470, 515, 560, 610, 590, 340, 305, 530, 574, 618, 655, 640, 372, 351, 602, 660, 704,
  748, 731, 418, 396,
];
const lastPeriod = [
  380, 395, 402, 431, 420, 270, 251, 404, 418, 440, 462, 455, 282, 266, 421, 447, 470, 489, 476, 301, 280, 452, 473, 490,
  512, 505, 322, 304,
];

const visitors = thisPeriod.map((value, index) => {
  const date = new Date(Date.UTC(2026, 10, 2 + index));
  return {
    label: date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }),
    longLabel: date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }),
    values: { now: value, before: lastPeriod[index] },
  };
});

/** Response times by region. Singapore was down for two hours, so it has a gap. */
const hours = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"];
const latency = {
  frankfurt: [42, 45, 51, 58, 61, 57, 55, 60, 52, 47],
  virginia: [88, 86, 90, 94, 103, 118, 124, 121, 112, 104],
  singapore: [131, 128, 126, null, null, 139, 122, 110, 98, 92],
};
const responseTimes = hours.map((label, index) => ({
  label,
  values: {
    frankfurt: latency.frankfurt[index],
    virginia: latency.virginia[index],
    singapore: latency.singapore[index],
  },
}));

const trends = [
  { name: "Signups", value: "48", values: [12, 15, 14, 21, 26, 25, 34, 39, 41, 48], tone: "success" as const },
  { name: "Open tickets", value: "17", values: [9, 11, 10, 12, 15, 14, 16, 15, 18, 17], tone: "danger" as const },
  { name: "Rating", value: "4.6", values: [4.6, 4.6, 4.5, 4.6, 4.7, 4.6, 4.6, 4.5, 4.6, 4.6], tone: "neutral" as const },
];

const inMs = (value: number) => `${value} ms`;

export function LineChartExample() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-12">
      <section aria-labelledby="line-chart-visitors" className="flex flex-col gap-4">
        <p id="line-chart-visitors" className="text-sm font-semibold text-foreground">
          Daily visitors <span className="font-normal text-muted-foreground">(example data)</span>
        </p>
        <LineChart
          title="Daily visitors, November 2 to 29"
          points={visitors}
          series={[
            { key: "now", label: "This period" },
            // The past is grey and dashed, so the present stands out.
            { key: "before", label: "Previous period", dashed: true, color: "var(--color-muted-foreground)" },
          ]}
          area
          periodLabel="Day"
        />
      </section>

      <section aria-labelledby="line-chart-latency" className="flex flex-col gap-4">
        <p id="line-chart-latency" className="text-sm font-semibold text-foreground">
          Response time by region <span className="font-normal text-muted-foreground">(example data)</span>
        </p>
        <LineChart
          title="Response time by region, today"
          points={responseTimes}
          series={[
            { key: "frankfurt", label: "Frankfurt" },
            { key: "virginia", label: "Virginia" },
            { key: "singapore", label: "Singapore" },
          ]}
          height={160}
          formatValue={inMs}
          periodLabel="Hour"
          missingLabel="No response"
        />
      </section>

      <section aria-labelledby="line-chart-trends" className="flex flex-col gap-4">
        <p id="line-chart-trends" className="text-sm font-semibold text-foreground">
          Last ten weeks <span className="font-normal text-muted-foreground">(example data)</span>
        </p>
        <ul className="divide-y divide-border border border-border bg-card">
          {trends.map((trend) => (
            <li key={trend.name} className="flex items-center gap-4 px-4 py-3 text-sm">
              <span className="min-w-0 flex-1 truncate text-foreground">{trend.name}</span>
              <Sparkline label={`${trend.name}, last ten weeks`} values={trend.values} tone={trend.tone} area />
              <span className="w-10 text-right font-semibold text-foreground tabular-nums">{trend.value}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
