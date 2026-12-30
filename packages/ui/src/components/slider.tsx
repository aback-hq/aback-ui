"use client";

import * as React from "react";
import { Slider as SliderPrimitive } from "radix-ui";

import { cn } from "../lib/utils";

export interface SliderProps extends React.ComponentProps<typeof SliderPrimitive.Root> {
  /** Accessible name. Required unless `aria-label` or `aria-labelledby` is used. */
  label?: string;
  /** A name for each thumb of a range, such as `["Lowest price", "Highest price"]`. */
  thumbLabels?: string[];
}

function Slider({
  className,
  label,
  thumbLabels,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...props
}: SliderProps) {
  const name = label ?? ariaLabel;
  const thumbId = React.useId();
  const thumbs = (props.value ?? props.defaultValue ?? [props.min ?? 0]).length;

  // Two thumbs with one name cannot be told apart, so a range says which end each is.
  function thumbName(index: number) {
    if (thumbLabels?.[index]) return thumbLabels[index];
    if (thumbs !== 2) return name;
    const end = index === 0 ? "minimum" : "maximum";
    return name ? `${name}, ${end}` : end;
  }

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      className={cn(
        "relative flex w-full touch-none select-none items-center",
        "data-[orientation=vertical]:h-44 data-[orientation=vertical]:w-4 data-[orientation=vertical]:flex-col",
        "data-[disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track
        data-slot="slider-track"
        className={cn(
          "relative grow overflow-hidden bg-secondary",
          "data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:w-full",
          "data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5",
        )}
      >
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="absolute bg-primary data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
        />
      </SliderPrimitive.Track>
      {Array.from({ length: thumbs }, (_, index) => (
        <SliderPrimitive.Thumb
          key={index}
          data-slot="slider-thumb"
          id={`${thumbId}-${index}`}
          aria-label={thumbs === 1 && ariaLabelledBy && !label ? undefined : thumbName(index)}
          // The label's text and then the thumb's own, such as "Price minimum".
          aria-labelledby={
            ariaLabelledBy && !label
              ? thumbs === 1
                ? ariaLabelledBy
                : `${ariaLabelledBy} ${thumbId}-${index}`
              : undefined
          }
          aria-describedby={ariaDescribedBy}
          className={cn(
            "relative block size-4 shrink-0 cursor-grab border-2 border-background bg-primary shadow-sm active:cursor-grabbing",
            "outline-none transition-colors pointer-coarse:after:absolute pointer-coarse:after:-inset-3 pointer-coarse:after:content-['']",
            "focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            "disabled:pointer-events-none",
          )}
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };
