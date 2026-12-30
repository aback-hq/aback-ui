import { IconBell } from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function BadgeCountExample() {
  return (
    <Button asChild variant="outline">
      <a href="/docs/changelog">
        <IconBell aria-hidden="true" />
        Updates
        <Badge variant="brand" className="px-1.5 tabular-nums">
          12<span className="sr-only"> unread</span>
        </Badge>
      </a>
    </Button>
  );
}
