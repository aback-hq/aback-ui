import * as React from "react";

import { cn } from "../lib/utils";

export interface BarListItem {
  /** A stable key. Defaults to the label when it is a string. */
  key?: string;
  label: React.ReactNode;
  value: number;
  /** Turns the label into a link. */
  href?: string;
  /** Extra text after the value, such as "was 4" or "+12%". */
  note?: React.ReactNode;
}

export interface BarListProps extends Omit<React.ComponentProps<"ul">, "children"> {
  items: BarListItem[];
  /** The whole that shares are taken from. Defaults to the sum of the values. */
  total?: number;
  /** Writes each row's share of the total after its value. */
  showShare?: boolean;
  /** Formats each value. Defaults to grouped digits, such as "1,204". */
  formatValue?: (value: number) => string;
  /** Shown instead of the list when there are no items. */
  empty?: React.ReactNode;
  /**
   * The component for links, such as your router's `Link`, so moving between
   * pages does not reload the app. It receives `href`. Defaults to `<a>`.
   */
  linkComponent?: React.ElementType<{ href: string }>;
}

const defaultFormat = (value: number) => value.toLocaleString("en-US");

/**
 * Ranked horizontal bars: top pages, referrers, countries, plans. Each row
 * writes its value (and share) as text, so the bar is decoration and hidden
 * from assistive technology. Bars are sized against the largest value; sort
 * the items before passing them in.
 */
function BarList({
  items,
  total,
  showShare = true,
  formatValue = defaultFormat,
  empty = "Nothing to show yet.",
  linkComponent: Link = "a",
  className,
  ...props
}: BarListProps) {
  if (items.length === 0) {
    return (
      <p
        {...(props as React.ComponentProps<"p">)}
        data-slot="bar-list-empty"
        className={cn("text-sm text-muted-foreground", className)}
      >
        {empty}
      </p>
    );
  }

  const largest = Math.max(1, ...items.map((item) => Math.max(0, item.value)));
  const whole = total ?? items.reduce((sum, item) => sum + Math.max(0, item.value), 0);

  return (
    <ul data-slot="bar-list" className={cn("flex flex-col gap-3", className)} {...props}>
      {items.map((item, index) => {
        const value = Math.max(0, item.value);
        const title = typeof item.label === "string" ? item.label : undefined;
        return (
          <li key={item.key ?? title ?? index} data-slot="bar-list-item" className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              {item.href ? (
                <Link
                  href={item.href}
                  title={title}
                  className="min-w-0 truncate text-foreground underline-offset-4 outline-none hover:text-link hover:underline focus-visible:ring-2 focus-visible:ring-focus-ring"
                >
                  {item.label}
                </Link>
              ) : (
                <span title={title} className="min-w-0 truncate text-foreground">
                  {item.label}
                </span>
              )}
              <span className="shrink-0 tabular-nums">
                <span className="font-semibold text-foreground">{formatValue(item.value)}</span>
                {showShare && whole > 0 ? (
                  <span className="ml-1.5 text-xs text-muted-foreground">{Math.round((value / whole) * 100)}%</span>
                ) : null}
                {item.note ? <span className="ml-1.5 text-xs text-muted-foreground">{item.note}</span> : null}
              </span>
            </div>
            <div aria-hidden="true" className="h-1.5 overflow-hidden bg-muted">
              <div className="h-full bg-primary-500" style={{ width: `${(value / largest) * 100}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export { BarList };
