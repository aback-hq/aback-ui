"use client";

import * as React from "react";
import { Tooltip as TooltipPrimitive } from "radix-ui";

import { cn } from "../lib/utils";

const DEFAULT_DELAY = 200;
const ProviderContext = React.createContext(false);
const TooltipTrigger = TooltipPrimitive.Trigger;

/**
 * Optional. Put one near the root of the app to share a delay between every
 * tooltip, and to open the next one at once while moving along a toolbar.
 */
function TooltipProvider({
  delayDuration = DEFAULT_DELAY,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return (
    <ProviderContext.Provider value>
      <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
    </ProviderContext.Provider>
  );
}

/** Works on its own. Inside a TooltipProvider it takes the provider's delay unless it sets one. */
function Tooltip({ delayDuration, ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  const provided = React.useContext(ProviderContext);
  const root = <TooltipPrimitive.Root data-slot="tooltip" delayDuration={delayDuration} {...props} />;
  return provided ? root : (
    <TooltipPrimitive.Provider delayDuration={delayDuration ?? DEFAULT_DELAY}>{root}</TooltipPrimitive.Provider>
  );
}

function TooltipContent({
  className,
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "z-[70] max-w-xs border border-border bg-popover px-2.5 py-1.5",
          "text-xs leading-relaxed text-popover-foreground shadow-md break-words",
          "origin-(--radix-tooltip-content-transform-origin) animate-pop-in data-[state=closed]:animate-pop-out",
          className,
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
