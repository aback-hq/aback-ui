"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function ConfirmDialogExample() {
  const [result, setResult] = useState("Nothing deleted or published yet.");

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap justify-center gap-3">
        <ConfirmDialog
          trigger={<Button variant="destructive">Delete project</Button>}
          title="Delete northwind-web?"
          description="Its deployments, domains, and environment variables are removed. This cannot be undone."
          confirmText="northwind-web"
          confirmLabel="Delete project"
          pendingLabel="Deleting"
          onConfirm={async () => {
            await wait(900);
            setResult("Deleted northwind-web (example only, nothing was removed).");
          }}
        />
        <ConfirmDialog
          trigger={<Button variant="outline">Publish changes</Button>}
          variant="default"
          title="Publish to production?"
          description="Visitors see the new version as soon as it is live."
          confirmLabel="Publish"
          pendingLabel="Publishing"
          onConfirm={async () => {
            await wait(700);
            throw new Error("The build is still running. Try again when it finishes.");
          }}
        />
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        {result}
      </p>
      <p className="max-w-sm text-center text-xs text-muted-foreground">
        Publishing always fails here, to show how an error stays in the dialog.
      </p>
    </div>
  );
}
