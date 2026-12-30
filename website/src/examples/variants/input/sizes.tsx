import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function InputSizesExample() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Field label="Small">
        <Input size="sm" placeholder="Filter by name" />
      </Field>
      <Field label="Default">
        <Input placeholder="Workspace name" />
      </Field>
      <Field label="Large">
        <Input size="lg" placeholder="you@example.com" type="email" autoComplete="email" />
      </Field>
    </div>
  );
}
