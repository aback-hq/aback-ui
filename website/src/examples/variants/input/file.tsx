import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function InputFileExample() {
  return (
    <Field
      className="w-full max-w-sm"
      label="Contact list"
      description="A CSV file with a header row."
    >
      <Input type="file" name="contacts" accept=".csv,text/csv" />
    </Field>
  );
}
