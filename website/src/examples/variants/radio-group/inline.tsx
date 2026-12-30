import { Field } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function RadioGroupInlineExample() {
  return (
    <div className="flex flex-col gap-3">
      <p id="page-size-label" className="text-sm font-medium text-foreground">
        Page size
      </p>
      <RadioGroup
        name="page-size"
        defaultValue="a4"
        aria-labelledby="page-size-label"
        className="flex flex-wrap gap-6"
      >
        <Field orientation="horizontal" label="A4">
          <RadioGroupItem value="a4" />
        </Field>
        <Field orientation="horizontal" label="Letter">
          <RadioGroupItem value="letter" />
        </Field>
        <Field orientation="horizontal" label="Legal">
          <RadioGroupItem value="legal" />
        </Field>
      </RadioGroup>
    </div>
  );
}
