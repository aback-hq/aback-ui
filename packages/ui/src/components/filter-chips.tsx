"use client";

import * as React from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { IconCheck } from "@tabler/icons-react";

import { cn } from "../lib/utils";

const ScrollContext = React.createContext(false);

export type FilterChipsProps = React.ComponentProps<typeof ToggleGroupPrimitive.Root> & {
  /** What the chips filter by, such as "Status". With a visible heading, use `aria-labelledby` instead. */
  label?: string;
  /** Keeps the chips on one row that scrolls sideways on a phone. Without it they wrap. */
  scroll?: boolean;
};

// Root is a single/multiple discriminated union; the wrapper keeps the same
// contract and forwards `type` untouched.
const FilterChipsRoot = ToggleGroupPrimitive.Root as React.ComponentType<
  Omit<FilterChipsProps, "label" | "scroll">
>;

/**
 * Filters for the list below them: each chip is on or off, and pressing one
 * that is on clears it. `type="single"` allows one choice at a time and gives
 * `onValueChange` an empty string when it is cleared; `type="multiple"` allows
 * any number and gives it an array.
 *
 * The group is one Tab stop and the arrow keys move along it.
 */
function FilterChips({ label, scroll = false, className, ref, ...props }: FilterChipsProps) {
  const row = React.useRef<HTMLDivElement>(null);
  React.useImperativeHandle(ref, () => row.current!, []);

  // Start with the first choice in view, for a page that opens already filtered.
  React.useEffect(() => {
    const element = row.current;
    const chosen = element?.querySelector<HTMLElement>("[data-state=on]");
    if (!element || !chosen || element.scrollWidth <= element.clientWidth) return;
    const offset = chosen.getBoundingClientRect().left - element.getBoundingClientRect().left;
    element.scrollLeft += offset - (element.clientWidth - chosen.offsetWidth) / 2;
  }, []);

  return (
    <ScrollContext.Provider value={scroll}>
      <FilterChipsRoot
        ref={row}
        data-slot="filter-chips"
        data-scroll={scroll ? "" : undefined}
        aria-label={label}
        className={cn(
          "flex min-w-0 flex-wrap items-center gap-2",
          // The padding leaves room for a focus ring, which a scroll box cuts off.
          scroll &&
            "max-sm:-m-1 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:p-1 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden",
          className,
        )}
        {...props}
      />
    </ScrollContext.Provider>
  );
}

export interface FilterChipProps
  extends Omit<React.ComponentProps<typeof ToggleGroupPrimitive.Item>, "asChild"> {
  /** How many results the filter has. Read out after the label, as in "Forms, 18". */
  count?: number | string;
  /** A 16px icon before the label. Decorative. */
  icon?: React.ReactNode;
}

function FilterChip({ count, icon, className, children, ...props }: FilterChipProps) {
  const scroll = React.useContext(ScrollContext);
  return (
    <ToggleGroupPrimitive.Item
      data-slot="filter-chip"
      className={cn(
        "group/filter-chip relative inline-flex min-h-8 max-w-full items-center gap-1.5 border border-border bg-card px-3 py-1 text-left text-sm font-medium text-foreground pointer-coarse:min-h-9",
        "outline-none transition-colors duration-150 hover:border-foreground/30",
        "focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-50",
        "data-[state=on]:border-primary data-[state=on]:bg-brand-wash data-[state=on]:text-link",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        scroll && "max-sm:max-w-none max-sm:shrink-0 max-sm:whitespace-nowrap",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span
          aria-hidden="true"
          data-slot="filter-chip-icon"
          className="flex shrink-0 text-muted-foreground group-data-[state=on]/filter-chip:text-current"
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 break-words">{children}</span>
      {count !== undefined ? (
        <>
          {/* The comma makes a screen reader pause between the label and the number. */}
          <span className="sr-only">{`, ${count}`}</span>
          <span
            aria-hidden="true"
            data-slot="filter-chip-count"
            className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums group-data-[state=on]/filter-chip:text-current"
          >
            {count}
          </span>
        </>
      ) : null}
      {/* A tick in the corner, so the choice is not shown by colour alone and
          the chips beside it do not move when it is made. */}
      <span
        aria-hidden="true"
        data-slot="filter-chip-check"
        className="absolute -top-px -right-px hidden size-3 items-center justify-center bg-primary text-primary-foreground group-data-[state=on]/filter-chip:flex"
      >
        <IconCheck stroke={3} className="size-2.5" />
      </span>
    </ToggleGroupPrimitive.Item>
  );
}

export { FilterChips, FilterChip };
