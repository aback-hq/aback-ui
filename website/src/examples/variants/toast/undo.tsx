"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";

export function ToastUndoExample() {
  const [archived, setArchived] = useState(false);

  function archive() {
    setArchived(true);
    toast("Conversation archived", {
      action: { label: "Undo", onClick: () => setArchived(false) },
    });
  }

  return (
    <div className="flex items-center gap-3 text-sm text-foreground">
      <span>{archived ? "In the archive" : "In your inbox"}</span>
      <Button variant="outline" size="sm" onClick={archive} disabled={archived}>
        Archive
      </Button>
    </div>
  );
}
