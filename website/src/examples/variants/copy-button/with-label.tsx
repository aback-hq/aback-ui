import { CopyButton } from "@/components/ui/copy-button";

export function CopyButtonWithLabelExample() {
  return (
    <CopyButton
      value="https://example.com/join/harbor"
      variant="outline"
      showLabel
      label="Copy invite link"
      copiedLabel="Link copied"
    />
  );
}
