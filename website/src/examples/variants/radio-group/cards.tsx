import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const speeds = [
  { value: "standard", label: "Standard", detail: "Arrives in 3 to 5 working days." },
  { value: "express", label: "Express", detail: "Arrives the next working day." },
  { value: "pickup", label: "Pickup", detail: "Ready in two hours at the counter." },
];

export function RadioGroupCardsExample() {
  return (
    <RadioGroup
      name="delivery"
      defaultValue="standard"
      aria-label="Delivery speed"
      className="w-full max-w-2xl sm:grid-cols-3"
    >
      {speeds.map((speed) => (
        <label
          key={speed.value}
          className="flex cursor-pointer flex-col gap-1 border border-border p-4 has-data-[state=checked]:border-primary"
        >
          <span className="flex items-center justify-between gap-2 text-sm font-medium text-foreground">
            {speed.label}
            <RadioGroupItem
              value={speed.value}
              aria-label={speed.label}
              aria-describedby={`delivery-${speed.value}`}
            />
          </span>
          <span id={`delivery-${speed.value}`} className="text-xs text-muted-foreground">
            {speed.detail}
          </span>
        </label>
      ))}
    </RadioGroup>
  );
}
