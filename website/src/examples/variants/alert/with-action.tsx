"use client";

import { useState } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function AlertWithActionExample() {
  const [sent, setSent] = useState(false);

  return (
    <Alert variant="warning" icon className="max-w-xl">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <AlertTitle>Confirm your email address</AlertTitle>
          <AlertDescription role="status">
            {sent ? "A new link is on its way." : "The link we sent has expired."}
          </AlertDescription>
        </div>
        <Button variant="outline" size="sm" disabled={sent} onClick={() => setSent(true)}>
          Send a new link
        </Button>
      </div>
    </Alert>
  );
}
