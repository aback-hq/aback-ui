import * as React from "react";
import { Slot } from "radix-ui";

import { cn } from "../lib/utils";

// Literal class names, so Tailwind can find every one of them in the source.
const gapClasses = {
  none: "gap-0",
  xs: "gap-1",
  sm: "gap-2",
  md: "gap-4",
  lg: "gap-6",
  xl: "gap-8",
} as const;

export type LayoutGap = keyof typeof gapClasses;

interface LayoutProps extends React.ComponentProps<"div"> {
  /** Render the child element instead of a div, such as a `<main>` or `<section>`. */
  asChild?: boolean;
}

const containerSizes = {
  sm: "max-w-2xl",
  md: "max-w-4xl",
  lg: "max-w-6xl",
  xl: "max-w-7xl",
  full: "max-w-full",
} as const;

export interface ContainerProps extends LayoutProps {
  size?: keyof typeof containerSizes;
}

/** A centred page column with the standard gutter: 16px on phones, 24px from md. */
function Container({ size = "lg", asChild = false, className, ...props }: ContainerProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="container"
      className={cn("mx-auto w-full px-4 md:px-6", containerSizes[size], className)}
      {...props}
    />
  );
}

export interface StackProps extends LayoutProps {
  gap?: LayoutGap;
}

/** A vertical flow with one gap between children. */
function Stack({ gap = "md", asChild = false, className, ...props }: StackProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="stack"
      className={cn("flex flex-col", gapClasses[gap], className)}
      {...props}
    />
  );
}

const alignClasses = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  baseline: "items-baseline",
  stretch: "items-stretch",
} as const;

const justifyClasses = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
} as const;

export interface GroupProps extends LayoutProps {
  gap?: LayoutGap;
  align?: keyof typeof alignClasses;
  justify?: keyof typeof justifyClasses;
  /** Wrap onto new lines on narrow screens. On by default, so rows never overflow. */
  wrap?: boolean;
}

/** A horizontal row for toolbars and action groups. */
function Group({
  gap = "sm",
  align = "center",
  justify = "start",
  wrap = true,
  asChild = false,
  className,
  ...props
}: GroupProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="group"
      className={cn(
        "flex flex-row",
        wrap && "flex-wrap",
        gapClasses[gap],
        alignClasses[align],
        justifyClasses[justify],
        className,
      )}
      {...props}
    />
  );
}

const gridColumns = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
  6: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6",
} as const;

/**
 * A joined grid has no gap: each cell is pulled up and left by 1px, so
 * neighbouring borders overlap and every line is one hairline. The grid pads
 * 1px back on the top and left to keep its outer edge in place. Cells stretch
 * to the row (an h-full cell would leave a 2px line under it), and a hovered
 * or focused cell comes to the front so its border shows on all four sides.
 */
const joinedGridClasses =
  "gap-0 pt-px pl-px *:relative *:-mt-px *:-ml-px *:h-auto *:self-stretch [&>*:hover]:z-1 [&>*:focus-within]:z-1";

export interface GridProps extends LayoutProps {
  /** Columns at the widest breakpoint. Narrower screens step down to one or two. */
  columns?: keyof typeof gridColumns;
  /** Ignored when `joined` is set. */
  gap?: LayoutGap;
  /**
   * Draws the cells with no gap, sharing one 1px border between neighbours.
   * Every direct child has to draw its own border on all four sides, such as
   * a Card, an outline Item, or an `<li>` holding one at full height.
   */
  joined?: boolean;
}

/** A responsive card grid that starts at one column on phones. */
function Grid({ columns = 3, gap = "md", joined = false, asChild = false, className, ...props }: GridProps) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      data-slot="grid"
      data-joined={joined ? "" : undefined}
      className={cn("grid", gridColumns[columns], joined ? joinedGridClasses : gapClasses[gap], className)}
      {...props}
    />
  );
}


export { Container, Grid, Group, Stack };
