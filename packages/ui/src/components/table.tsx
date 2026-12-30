"use client";

import * as React from "react";

import { useOverflow } from "../lib/use-overflow";
import { cn } from "../lib/utils";

export interface TableProps extends React.ComponentProps<"table"> {
  /** Props for the container that scrolls sideways when the table is wider than the page. */
  containerProps?: React.ComponentProps<"div">;
}

/** The caption, or the first three column headers. */
function nameFromContent(container: HTMLElement) {
  const text = (element: Element) => element.textContent?.trim() ?? "";
  const caption = container.querySelector("caption");
  if (caption && text(caption)) return text(caption);
  const headers = Array.from(container.querySelectorAll("thead th"), text).filter(Boolean);
  return headers.length > 0 ? `Table: ${headers.slice(0, 3).join(", ")}` : undefined;
}

/**
 * A data table in a container that scrolls sideways when it has to. While it
 * scrolls, the container is a Tab stop and a named region, so a keyboard can
 * reach the hidden columns; when everything fits it is neither. The region
 * takes its name from `containerProps`, the table's own label, its caption, or
 * its first column headers, so two unnamed tables on a page can be told apart.
 */
function Table({ className, containerProps, ...props }: TableProps) {
  const {
    className: containerClassName,
    tabIndex,
    role,
    ref: containerRef,
    "aria-label": containerLabel,
    "aria-labelledby": containerLabelledBy,
    ...containerRest
  } = containerProps ?? {};
  const container = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(containerRef, () => container.current!, []);
  const scrolls = useOverflow(container);
  const [ownName, setOwnName] = React.useState<string>();

  React.useEffect(() => {
    if (scrolls && container.current) setOwnName(nameFromContent(container.current));
  }, [scrolls]);

  const labelledBy = containerLabelledBy ?? (containerLabel ? undefined : props["aria-labelledby"]);
  const label = labelledBy ? undefined : (containerLabel ?? props["aria-label"] ?? ownName ?? "Table");

  return (
    <div
      {...containerRest}
      ref={container}
      data-slot="table-container"
      tabIndex={tabIndex ?? (scrolls ? 0 : undefined)}
      role={role ?? (scrolls ? "region" : undefined)}
      aria-label={scrolls || role ? label : undefined}
      aria-labelledby={scrolls || role ? labelledBy : undefined}
      className={cn(
        "relative w-full overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
        containerClassName,
      )}
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom border-collapse text-sm", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("bg-muted/40 [&_tr]:border-b [&_tr]:border-border", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t border-border bg-muted/40 font-medium", className)}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-border transition-colors duration-150 hover:bg-muted/40 data-[state=selected]:bg-muted",
        className,
      )}
      {...props}
    />
  );
}

export interface TableHeadProps extends React.ComponentProps<"th"> {
  /** Lines up with a column of numbers. Set it on the column's cells too. */
  numeric?: boolean;
}

function TableHead({ numeric = false, className, ...props }: TableHeadProps) {
  return (
    <th
      data-slot="table-head"
      scope="col"
      className={cn(
        "h-9 whitespace-nowrap px-3 align-middle text-xs font-medium uppercase tracking-wide text-muted-foreground",
        numeric ? "text-right" : "text-left",
        className,
      )}
      {...props}
    />
  );
}

export interface TableCellProps extends React.ComponentProps<"td"> {
  /** Right-aligned, with digits of equal width, so a column of numbers can be compared. */
  numeric?: boolean;
}

function TableCell({ numeric = false, className, ...props }: TableCellProps) {
  return (
    <td
      data-slot="table-cell"
      className={cn("px-3 py-3 align-middle text-foreground", numeric && "text-right tabular-nums", className)}
      {...props}
    />
  );
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
};
