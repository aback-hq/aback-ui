"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

const total = 5;

export function ProgressWithValueExample() {
  const [done, setDone] = useState(2);

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Progress value={done} max={total} label="Profile setup" showValue />
      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        {done} of {total} steps finished
        <Button size="sm" variant="outline" onClick={() => setDone(done === total ? 0 : done + 1)}>
          {done === total ? "Start again" : "Finish a step"}
        </Button>
      </div>
    </div>
  );
}
