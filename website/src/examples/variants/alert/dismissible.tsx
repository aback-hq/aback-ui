"use client";

import { useState } from "react";
import { IconX } from "@tabler/icons-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function AlertDismissibleExample() {
  const [visible, setVisible] = useState(true);

  if (!visible) {
    return (
      <Button variant="outline" size="sm" onClick={() => setVisible(true)}>
        Show the message again
      </Button>
    );
  }

  return (
    <Alert variant="muted" icon className="max-w-lg">
      <AlertDescription className="flex-1">Reports now open in a new layout.</AlertDescription>
      <Button variant="ghost" size="icon-xs" className="-my-0.5" aria-label="Dismiss" onClick={() => setVisible(false)}>
        <IconX aria-hidden="true" />
      </Button>
    </Alert>
  );
}
