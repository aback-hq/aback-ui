"use client";

import * as React from "react";
import { Dialog as SheetPrimitive } from "radix-ui";
import { IconX } from "@tabler/icons-react";

import { useReturnFocus } from "../lib/return-focus";
import { cn } from "../lib/utils";

const Sheet = SheetPrimitive.Root;
const SheetTrigger = SheetPrimitive.Trigger;
const SheetClose = SheetPrimitive.Close;
const SheetPortal = SheetPrimitive.Portal;

type SheetSide = "top" | "right" | "bottom" | "left";

const sideClasses: Record<SheetSide, string> = {
  right:
    "inset-y-0 right-0 h-full w-3/4 max-w-sm border-l data-[state=open]:animate-sheet-in-right data-[state=closed]:animate-sheet-out-right",
  left:
    "inset-y-0 left-0 h-full w-3/4 max-w-sm border-r data-[state=open]:animate-sheet-in-left data-[state=closed]:animate-sheet-out-left",
  top:
    "inset-x-0 top-0 h-auto max-h-[85dvh] w-full border-b data-[state=open]:animate-sheet-in-top data-[state=closed]:animate-sheet-out-top",
  bottom:
    "inset-x-0 bottom-0 h-auto max-h-[85dvh] w-full border-t data-[state=open]:animate-sheet-in-bottom data-[state=closed]:animate-sheet-out-bottom",
};

function SheetOverlay({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay>) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/50 backdrop-blur-sm dark:bg-black/70",
        "data-[state=open]:animate-overlay-in data-[state=closed]:animate-overlay-out",
        className,
      )}
      {...props}
    />
  );
}

// Keeps content clear of a phone's notch and home bar when the page draws
// under them (viewport-fit=cover). Zero everywhere else.
const sheetPadding = {
  default:
    "gap-4 pt-[max(1.5rem,env(safe-area-inset-top))] pr-[max(1.5rem,env(safe-area-inset-right))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(1.5rem,env(safe-area-inset-left))]",
  none: "gap-0 p-0",
} as const;

export interface SheetContentProps extends React.ComponentProps<typeof SheetPrimitive.Content> {
  side?: SheetSide;
  /** `none` for content that runs to the edges, such as a navigation list. */
  padding?: keyof typeof sheetPadding;
  showCloseButton?: boolean;
  /** Accessible name of the close button, for translation. */
  closeLabel?: string;
}

/**
 * The panel. Closing it gives focus back to whatever opened it, with or
 * without a SheetTrigger. When the content includes a SheetBody, the body
 * scrolls between a fixed header and footer; otherwise the panel scrolls.
 */
function SheetContent(props: SheetContentProps) {
  return (
    <SheetPortal>
      <SheetOverlay />
      <SheetPanel {...props} />
    </SheetPortal>
  );
}

// Mounts when the sheet opens, which is when useReturnFocus has to look.
function SheetPanel({
  className,
  children,
  side = "right",
  padding = "default",
  showCloseButton = true,
  closeLabel = "Close",
  onCloseAutoFocus,
  onSubmit,
  ...props
}: SheetContentProps) {
  const returnFocus = useReturnFocus(onCloseAutoFocus);

  return (
    <SheetPrimitive.Content
      data-slot="sheet-content"
      data-side={side}
      onCloseAutoFocus={returnFocus}
      onSubmit={(event) => {
        onSubmit?.(event);
        // React events pass through portals, so without this a form in here
        // would also submit a form the sheet was rendered in.
        event.stopPropagation();
      }}
      className={cn(
        "fixed z-50 flex flex-col overflow-y-auto overscroll-contain border-border bg-popover text-popover-foreground shadow-2xl",
        "has-[>[data-slot=sheet-body]]:overflow-hidden",
        sheetPadding[padding],
        sideClasses[side],
        className,
      )}
      {...props}
    >
      {children}
      {showCloseButton ? (
        <SheetPrimitive.Close
          data-slot="sheet-close"
          className={cn(
            "absolute right-3 top-3 inline-flex size-8 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
            "outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-popover",
          )}
        >
          <IconX aria-hidden="true" className="size-4" />
          <span className="sr-only">{closeLabel}</span>
        </SheetPrimitive.Close>
      ) : null}
    </SheetPrimitive.Content>
  );
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sheet-header" className={cn("flex flex-col gap-1.5 pr-6", className)} {...props} />;
}

/** The part that scrolls when the content is long. The header and footer stay in view. */
function SheetBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-body"
      className={cn("-mx-6 min-h-0 flex-1 overflow-y-auto px-6 py-1", className)}
      {...props}
    />
  );
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: React.ComponentProps<typeof SheetPrimitive.Title>) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-lg font-semibold leading-snug tracking-tight break-words", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description>) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetPortal,
  SheetOverlay,
  SheetContent,
  SheetHeader,
  SheetBody,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
