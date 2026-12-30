"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function ConfirmDialogTypeExample() {
  const [deleted, setDeleted] = useState(false);

  return (
    <div className="flex flex-col items-center gap-3">
      <ConfirmDialog
        trigger={<Button variant="destructive">Delete workspace</Button>}
        title="Delete the harbor workspace?"
        description="All 14 projects and their files are deleted. This cannot be undone."
        confirmText="harbor"
        confirmLabel="Delete workspace"
        onConfirm={() => setDeleted(true)}
      />
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {deleted ? "Workspace deleted. This example removed nothing." : ""}
      </p>
    </div>
  );
}
