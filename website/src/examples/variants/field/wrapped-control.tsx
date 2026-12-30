import { Field } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

export function FieldWrappedControlExample() {
  return (
    <Field
      className="w-full max-w-sm"
      label="Session timeout"
      description="People are signed out after this long without activity."
    >
      {(control) => (
        <InputGroup>
          <InputGroupInput {...control} inputMode="numeric" defaultValue="30" />
          <InputGroupAddon align="end">minutes</InputGroupAddon>
        </InputGroup>
      )}
    </Field>
  );
}
