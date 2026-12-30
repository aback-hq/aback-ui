import { ColumnChart } from "@/components/ui/column-chart";

const points = [
  { label: "Jul", longLabel: "July 2026", values: { web: 320, app: 140 } },
  { label: "Aug", longLabel: "August 2026", values: { web: 290, app: 180 } },
  { label: "Sep", longLabel: "September 2026", values: { web: 350, app: 230 } },
  { label: "Oct", longLabel: "October 2026", values: { web: 370, app: 310 } },
  { label: "Nov", longLabel: "November 2026", values: { web: 340, app: 390 } },
];

export function ColumnChartStackedExample() {
  return (
    <ColumnChart
      className="w-full max-w-lg"
      title="Bookings by channel, July to November 2026"
      points={points}
      series={[
        { key: "web", label: "Website" },
        { key: "app", label: "Mobile app" },
      ]}
      height={160}
      periodLabel="Month"
    />
  );
}
