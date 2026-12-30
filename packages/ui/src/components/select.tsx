import * as React from "react";
import { IconChevronDown } from "@tabler/icons-react";

import { cn } from "../lib/utils";

const selectClassName = [
  // 16px on touch screens: iOS zooms the page into a field with smaller text.
  "h-9 w-full appearance-none truncate border border-input bg-background px-3 pr-9 text-sm text-foreground shadow-xs pointer-coarse:text-base",
  "outline-none transition-[color,background-color,border-color,box-shadow] duration-200",
  "hover:border-foreground/30 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive",
].join(" ");

const selectSizes = { sm: "h-8 pl-2.5 pr-8", default: "" } as const;

export interface SelectProps extends Omit<React.ComponentProps<"select">, "size"> {
  /** The height: 32 or 36 pixels. A number is the native `size` attribute. */
  size?: keyof typeof selectSizes | number;
  /** Classes for the frame around the select. Set the width here, such as `w-40`. */
  containerClassName?: string;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select({ className, containerClassName, size = "default", children, ...props }, ref) {
    const preset = typeof size === "string" ? size : "default";
    return (
      <div data-slot="select" className={cn("relative w-full", containerClassName)}>
        <select
          ref={ref}
          size={typeof size === "number" ? size : undefined}
          data-slot="select-control"
          className={cn(selectClassName, selectSizes[preset], className)}
          {...props}
        >
          {children}
        </select>
        <IconChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
    );
  },
);
Select.displayName = "Select";

export { Select, selectClassName };
