import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";

export function CheckboxWithDescriptionExample() {
  return (
    <Field
      className="max-w-sm"
      orientation="horizontal"
      label="Make this page public"
      description="Anyone with the link can read it. Only members can edit."
    >
      <Checkbox name="public" />
    </Field>
  );
}
