import { IconBold, IconItalic, IconLink, IconStrikethrough } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const tools = [
  { label: "Bold", icon: IconBold },
  { label: "Italic", icon: IconItalic },
  { label: "Strikethrough", icon: IconStrikethrough },
  { label: "Insert link", icon: IconLink },
];

export function TooltipToolbarExample() {
  return (
    <TooltipProvider delayDuration={400}>
      <div role="group" aria-label="Text formatting" className="flex border border-border">
        {tools.map(({ label, icon: Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={label}>
                <Icon aria-hidden="true" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}
