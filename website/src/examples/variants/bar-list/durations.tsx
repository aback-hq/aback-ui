import { BarList } from "@/components/ui/bar-list";

const stages = [
  { label: "Build", value: 142, note: "was 180" },
  { label: "Tests", value: 96, note: "was 91" },
  { label: "Upload", value: 18, note: "was 18" },
];

export function BarListDurationsExample() {
  return (
    <BarList
      items={stages}
      showShare={false}
      formatValue={(seconds) => `${seconds} s`}
      aria-label="Time by release stage"
      className="w-full max-w-sm"
    />
  );
}
