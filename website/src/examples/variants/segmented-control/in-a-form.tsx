"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

export function SegmentedControlFormExample() {
  const [sent, setSent] = useState("");

  return (
    <form
      className="flex w-full max-w-xs flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(`Submitted priority=${new FormData(event.currentTarget).get("priority")}`);
      }}
    >
      <p id="priority-label" className="text-sm font-medium text-foreground">
        Priority
      </p>
      <SegmentedControl name="priority" defaultValue="normal" fullWidth aria-labelledby="priority-label">
        <SegmentedControlItem value="low">Low</SegmentedControlItem>
        <SegmentedControlItem value="normal">Normal</SegmentedControlItem>
        <SegmentedControlItem value="high">High</SegmentedControlItem>
      </SegmentedControl>
      <Button type="submit" className="self-start">
        Create ticket
      </Button>
      <p role="status" className="min-h-4 font-mono text-xs text-muted-foreground">
        {sent}
      </p>
    </form>
  );
}
