import { IconCopy, IconPencil, IconTrash } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";

export function ButtonIconOnlyExample() {
  return (
    <div className="flex items-center gap-1">
      <Button variant="ghost" size="icon" aria-label="Rename file">
        <IconPencil aria-hidden="true" />
      </Button>
      <Button variant="ghost" size="icon" aria-label="Duplicate file">
        <IconCopy aria-hidden="true" />
      </Button>
      <Button variant="ghost" size="icon" aria-label="Delete file">
        <IconTrash aria-hidden="true" />
      </Button>
    </div>
  );
}
