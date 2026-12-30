"use client";

import * as React from "react";
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui";

import { useOverflow } from "../lib/use-overflow";
import { cn } from "../lib/utils";

type ScrollbarVisibility = NonNullable<
  React.ComponentProps<typeof ScrollAreaPrimitive.Root>["type"]
>;

export interface ScrollAreaProps
  extends React.ComponentProps<typeof ScrollAreaPrimitive.Root> {
  /** When the custom scrollbar is visible. Defaults to Radix's hover behavior. */
  scrollbarVisibility?: ScrollbarVisibility;
  /** The directions that scroll. */
  orientation?: "vertical" | "horizontal" | "both";
}

function Scrollbar({ orientation }: { orientation: "vertical" | "horizontal" }) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "flex touch-none select-none p-px transition-colors",
        orientation === "vertical" ? "h-full w-2.5" : "h-2.5 w-full flex-col",
      )}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 bg-scrollbar-thumb hover:bg-scrollbar-thumb-hover"
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

/**
 * A box that scrolls with themed scrollbars. While its content overflows it
 * is a Tab stop, so the arrow keys can scroll it; when everything fits it is
 * not. Name it with `aria-label` to announce it as a region.
 */

function ScrollArea({
  className,
  children,
  scrollbarVisibility = "hover",
  orientation = "vertical",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: ScrollAreaProps) {
  const viewport = React.useRef<HTMLDivElement>(null);
  const overflows = useOverflow(viewport);

  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      type={scrollbarVisibility}
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        ref={viewport}
        data-slot="scroll-area-viewport"
        tabIndex={overflows ? 0 : undefined}
        role={ariaLabel || ariaLabelledBy ? "region" : undefined}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className="size-full outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {orientation !== "horizontal" ? <Scrollbar orientation="vertical" /> : null}
      {orientation !== "vertical" ? <Scrollbar orientation="horizontal" /> : null}
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

export { ScrollArea };
