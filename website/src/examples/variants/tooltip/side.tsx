import { IconDownload } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function TooltipSideExample() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline">
          <IconDownload aria-hidden="true" />
          Export
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">CSV, up to 10,000 rows</TooltipContent>
    </Tooltip>
  );
}
