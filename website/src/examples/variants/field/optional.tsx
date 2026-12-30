import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function FieldOptionalExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Field label="Company name" required>
        <Input name="company" autoComplete="organization" />
      </Field>
      <Field
        label="Tax number"
        action={<span className="text-xs text-muted-foreground">Optional</span>}
        description="Printed on your invoices."
      >
        <Input name="tax-number" />
      </Field>
    </div>
  );
}
