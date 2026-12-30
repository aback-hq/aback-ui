"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function CardWithActionExample() {
  const [paused, setPaused] = useState(false);

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Nightly import</CardTitle>
        <CardDescription>Copies new orders from the shop.</CardDescription>
        <CardAction>
          <Button variant="outline" size="sm" onClick={() => setPaused(!paused)}>
            {paused ? "Resume" : "Pause"}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p role="status" className="text-sm text-foreground">
          {paused ? "Paused. No runs are planned." : "Next run: December 9, 02:00 UTC."}
        </p>
      </CardContent>
    </Card>
  );
}
