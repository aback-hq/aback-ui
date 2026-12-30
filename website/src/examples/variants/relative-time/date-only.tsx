import { LocalTime } from "@/components/ui/relative-time";

const format = { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" } as const;

export function RelativeTimeDateOnlyExample() {
  return (
    <p className="text-sm text-foreground">
      Invoice due on{" "}
      <LocalTime date="2026-12-31T00:00:00Z" format={format} className="font-medium" />
    </p>
  );
}
