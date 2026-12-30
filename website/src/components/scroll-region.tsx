"use client";

import { useRef } from "react";

import { useOverflow } from "@aback-ui/ui/lib/use-overflow";
import { cn } from "@aback-ui/ui";

/**
 * A box that scrolls sideways when its content is too wide. Only while it
 * does is it a named region in the Tab order, so a keyboard can scroll it and
 * a page of short samples adds no extra stops.
 */
export function ScrollRegion({
  label,
  html,
  className,
  children,
}: {
  label: string;
  /** Trusted markup, such as highlighted code from the build. */
  html?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const scrolls = useOverflow(ref);
  const region = scrolls ? ({ tabIndex: 0, role: "region", "aria-label": label } as const) : {};
  const classes = cn(
    "overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
    className,
  );
  return html === undefined ? (
    <div ref={ref} {...region} className={classes}>
      {children}
    </div>
  ) : (
    <div ref={ref} {...region} className={classes} dangerouslySetInnerHTML={{ __html: html }} />
  );
}
