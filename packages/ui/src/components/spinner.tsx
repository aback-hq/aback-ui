import * as React from "react";
import { IconLoader2 } from "@tabler/icons-react";

import { cn } from "../lib/utils";

const spinnerSizes = {
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
} as const;

export interface SpinnerProps extends React.ComponentProps<"span"> {
  /** Announced to assistive technology. */
  label?: string;
  size?: keyof typeof spinnerSizes;
  /**
   * Hides the spinner from assistive technology. Use it when the text beside
   * it already says what is happening, so it is not announced twice.
   */
  decorative?: boolean;
}

function Spinner({
  label = "Loading",
  size = "md",
  decorative = false,
  className,
  ...props
}: SpinnerProps) {
  return (
    <span
      data-slot="spinner"
      role={decorative ? undefined : "status"}
      aria-hidden={decorative || undefined}
      className={cn("inline-flex items-center justify-center text-muted-foreground", className)}
      {...props}
    >
      <IconLoader2 aria-hidden="true" className={cn("animate-spin", spinnerSizes[size])} />
      {decorative ? null : <span className="sr-only">{label}</span>}
    </span>
  );
}

export { Spinner };
