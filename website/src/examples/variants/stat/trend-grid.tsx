import { Stat, StatGrid } from "@/components/ui/stat";

export function StatTrendGridExample() {
  return (
    <StatGrid columns={4} joined className="w-full">
      <Stat label="Revenue" value="$18,240" trend={{ direction: "up", label: "+6% vs October" }} />
      <Stat label="Orders" value="412" trend={{ direction: "flat", label: "Same as October" }} />
      <Stat label="Refunds" value="9" trend={{ direction: "down", label: "-3 vs October", tone: "success" }} />
      <Stat
        label="Average delivery"
        value="2.8"
        unit="days"
        trend={{ direction: "up", label: "+0.4 vs October", tone: "danger" }}
      />
    </StatGrid>
  );
}
