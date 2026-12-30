import * as React from "react";

import { cn } from "../lib/utils";

const titleSizes = {
  sm: "text-2xl",
  default: "text-3xl",
  lg: "text-4xl sm:text-5xl",
} as const;

const descriptionSizes = { sm: "text-sm", default: "text-base", lg: "text-lg" } as const;

export interface PageHeaderProps extends Omit<React.ComponentProps<"header">, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  eyebrow?: React.ReactNode;
  actions?: React.ReactNode;
  /**
   * Heading element for the title. Defaults to `h1`, which is the correct
   * choice for a page. Pass `h2` or `h3` only when the header introduces a
   * section below an existing page heading, such as a documentation preview.
   */
  as?: "h1" | "h2" | "h3";
  /** `sm` for an app page, `default` for a document, `lg` for a landing page. */
  size?: keyof typeof titleSizes;
  /** `end` puts the actions beside the title on wide screens. On a phone they always go below. */
  actionsPlacement?: "below" | "end";
}

/**
 * The page title block. It renders the page's single <h1> by default.
 * Breadcrumbs belong directly below this block, not inside it.
 */
function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  as: Heading = "h1",
  size = "default",
  actionsPlacement = "below",
  className,
  ...props
}: PageHeaderProps) {
  const beside = actionsPlacement === "end" && Boolean(actions);
  const text = (
    <>
      {eyebrow ? (
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {eyebrow}
        </p>
      ) : null}
      <Heading
        className={cn(
          "font-bold leading-tight tracking-tight break-words text-foreground text-balance",
          titleSizes[size],
        )}
      >
        {title}
      </Heading>
      {description ? (
        <p className={cn("max-w-3xl leading-relaxed text-muted-foreground", descriptionSizes[size])}>
          {description}
        </p>
      ) : null}
    </>
  );

  return (
    <header
      data-slot="page-header"
      className={cn(
        "flex flex-col",
        beside ? "gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6" : "gap-2",
        className,
      )}
      {...props}
    >
      {beside ? <div className="flex min-w-0 flex-col gap-2">{text}</div> : text}
      {actions ? (
        <div className={cn("flex flex-wrap items-center gap-2", beside ? "shrink-0" : "mt-2")}>{actions}</div>
      ) : null}
    </header>
  );
}

export { PageHeader };
