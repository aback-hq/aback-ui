"use client";

import { useState } from "react";

import { Slider } from "@/components/ui/slider";

export function SliderRangeExample() {
  const [price, setPrice] = useState([40, 160]);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium text-foreground">Price per night</span>
        <span className="tabular-nums text-muted-foreground">
          ${price[0]} to ${price[1]}
        </span>
      </div>
      <Slider
        min={0}
        max={300}
        step={10}
        minStepsBetweenThumbs={1}
        value={price}
        onValueChange={setPrice}
        thumbLabels={["Lowest price", "Highest price"]}
      />
    </div>
  );
}
