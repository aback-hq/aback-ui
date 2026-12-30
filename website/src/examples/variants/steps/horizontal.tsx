"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Step, Steps } from "@/components/ui/steps";

const steps = ["Address", "Delivery", "Payment"];

export function StepsHorizontalExample() {
  const [current, setCurrent] = useState(1);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <Steps orientation="horizontal" aria-label="Checkout progress">
        {steps.map((title, index) => (
          <Step
            key={title}
            title={title}
            status={index < current ? "complete" : index === current ? "current" : "upcoming"}
          />
        ))}
      </Steps>
      <div className="flex gap-2">
        <Button variant="outline" disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          Back
        </Button>
        <Button disabled={current === steps.length} onClick={() => setCurrent(current + 1)}>
          {current >= steps.length - 1 ? "Pay" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
