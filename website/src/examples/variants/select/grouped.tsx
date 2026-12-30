import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";

export function SelectGroupedExample() {
  return (
    <Field className="w-full max-w-xs" label="Export format" required>
      <Select name="format" defaultValue="" required>
        <option value="" disabled>
          Choose a format
        </option>
        <optgroup label="Documents">
          <option value="pdf">PDF</option>
          <option value="docx">Word document</option>
        </optgroup>
        <optgroup label="Data">
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
        </optgroup>
      </Select>
    </Field>
  );
}
