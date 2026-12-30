"use client";

import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { IconCheck, IconMinus } from "@tabler/icons-react";

import { cn } from "../lib/utils";

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        // The edge is all there is of an unchecked box, so it keeps 3:1 against
        // the page (WCAG 1.4.11). On touch screens the target grows around it.
        "peer relative size-4 shrink-0 cursor-pointer border border-foreground/50 bg-background shadow-xs outline-none transition-colors duration-200",
        "hover:border-foreground/70 pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5 pointer-coarse:after:content-['']",
        "focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
        "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
        "aria-invalid:border-destructive",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="group/indicator flex size-full items-center justify-center text-current"
      >
        <IconCheck
          aria-hidden="true"
          className="size-3.5 group-data-[state=indeterminate]/indicator:hidden"
          stroke={3}
        />
        <IconMinus
          aria-hidden="true"
          className="hidden size-3.5 group-data-[state=indeterminate]/indicator:block"
          stroke={3}
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
