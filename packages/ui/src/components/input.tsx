import * as React from "react";

import { cn } from "../lib/utils";

const inputClassName = [
  // 16px on touch screens: iOS zooms the page into a field with smaller text.
  "flex h-9 w-full min-w-0 border border-input bg-transparent px-3 py-1 text-sm text-foreground shadow-xs pointer-coarse:text-base",
  "outline-none transition-[color,background-color,border-color,box-shadow] duration-200",
  "placeholder:text-muted-foreground",
  "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
  "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:cursor-not-allowed disabled:opacity-50",
  "aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive",
  "dark:bg-input/30",
].join(" ");

const inputSizes = { sm: "h-8 px-2.5", default: "", lg: "h-10 px-3.5" } as const;

export interface InputProps extends Omit<React.ComponentProps<"input">, "size"> {
  /** The height: 32, 36, or 40 pixels. A number is the native `size` attribute. */
  size?: keyof typeof inputSizes | number;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, type, size = "default", ...props }, ref) {
    const preset = typeof size === "string" ? size : "default";
    return (
      <input
        ref={ref}
        type={type}
        size={typeof size === "number" ? size : undefined}
        data-slot="input"
        className={cn(inputClassName, inputSizes[preset], className)}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export { Input, inputClassName };
