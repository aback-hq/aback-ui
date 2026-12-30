import { IconHelpCircle } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function PopoverExplanationExample() {
  return (
    <div className="flex items-center gap-1 text-sm font-medium text-foreground">
      Active users
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon-xs" aria-label="How active users are counted">
            <IconHelpCircle aria-hidden="true" />
          </Button>
        </PopoverTrigger>
        <PopoverContent side="top" aria-label="How active users are counted" className="text-sm">
          <p>
            People who opened the app at least once in the last 30 days. Each person counts once,
            however many devices they use.
          </p>
        </PopoverContent>
      </Popover>
    </div>
  );
}
