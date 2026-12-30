import { Field } from "@/components/ui/field";
import { Select } from "@/components/ui/select";

export function SelectSizesExample() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-5">
      <Field label="Small">
        <Select size="sm" defaultValue="newest">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </Select>
      </Field>
      <Field label="Default">
        <Select defaultValue="viewer">
          <option value="viewer">Viewer</option>
          <option value="editor">Editor</option>
          <option value="admin">Admin</option>
        </Select>
      </Field>
    </div>
  );
}
