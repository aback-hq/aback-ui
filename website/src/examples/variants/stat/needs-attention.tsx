import { IconDatabase } from "@tabler/icons-react";

import { Badge } from "@/components/ui/badge";
import { Stat } from "@/components/ui/stat";

export function StatNeedsAttentionExample() {
  return (
    <Stat
      className="w-full max-w-xs"
      icon={<IconDatabase />}
      label="Storage used"
      badge={<Badge variant="warning">Almost full</Badge>}
      value="46.2"
      unit="of 50 GB"
      hint="Uploads stop when it is full."
      tone="warning"
      emphasis
    />
  );
}
