import { CopyButton } from "@/components/ui/copy-button";
import { Field } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";

const address = "https://example.com/feeds/orders.xml";

export function CopyButtonInFieldExample() {
  return (
    <Field className="w-full max-w-sm" label="Feed address">
      {(control) => (
        <InputGroup>
          <InputGroupInput {...control} readOnly value={address} />
          <InputGroupAddon align="end" variant="inline">
            <CopyButton value={address} label="Copy feed address" size="icon-xs" />
          </InputGroupAddon>
        </InputGroup>
      )}
    </Field>
  );
}
