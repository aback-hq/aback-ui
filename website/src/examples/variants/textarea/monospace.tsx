import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

export function TextareaMonospaceExample() {
  return (
    <Field
      className="w-full max-w-sm"
      label="Allowed domains"
      description="One per line. Leave it empty to allow all of them."
    >
      <Textarea
        name="domains"
        rows={4}
        spellCheck={false}
        className="resize-none font-mono text-xs"
        placeholder={"example.com\nshop.example.com"}
      />
    </Field>
  );
}
