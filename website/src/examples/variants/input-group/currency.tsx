import { Field } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

export function InputGroupCurrencyExample() {
  return (
    <Field className="w-full max-w-xs" label="Hourly rate" description="In US dollars, before tax.">
      {(control) => (
        <InputGroup>
          <InputGroupAddon>$</InputGroupAddon>
          <InputGroupInput
            {...control}
            name="rate"
            inputMode="decimal"
            placeholder="0.00"
            className="text-right tabular-nums"
          />
          <InputGroupAddon align="end">per hour</InputGroupAddon>
        </InputGroup>
      )}
    </Field>
  );
}
