import { Field } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";

export function FieldSettingsRowExample() {
  return (
    <div className="w-full max-w-md divide-y divide-border border border-border">
      <Field
        className="p-4"
        orientation="horizontal"
        controlPosition="end"
        label="Weekly summary"
        description="An email every Monday with last week's activity."
      >
        <Switch defaultChecked />
      </Field>
      <Field
        className="p-4"
        orientation="horizontal"
        controlPosition="end"
        label="Mentions"
        description="Notify me when someone mentions me in a comment."
      >
        <Switch />
      </Field>
    </div>
  );
}
