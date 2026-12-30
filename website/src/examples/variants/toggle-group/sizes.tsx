import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const sizes = [
  { size: "sm", label: "Small" },
  { size: "default", label: "Default" },
  { size: "lg", label: "Large" },
] as const;

export function ToggleGroupSizesExample() {
  return (
    <div className="flex flex-col items-start gap-4">
      {sizes.map(({ size, label }) => (
        <ToggleGroup key={size} type="single" size={size} defaultValue="week" aria-label={`${label} date range`}>
          <ToggleGroupItem value="day">Day</ToggleGroupItem>
          <ToggleGroupItem value="week">Week</ToggleGroupItem>
          <ToggleGroupItem value="month">Month</ToggleGroupItem>
        </ToggleGroup>
      ))}
    </div>
  );
}
