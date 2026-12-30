"use client";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

async function revokeKey() {
  await new Promise((resolve) => setTimeout(resolve, 800));
  throw new Error("The key is still used by one webhook. Remove the webhook first.");
}

export function ConfirmDialogFailingExample() {
  return (
    <ConfirmDialog
      trigger={<Button variant="outline">Revoke key</Button>}
      title="Revoke this API key?"
      description="Requests that use the key stop working at once."
      confirmLabel="Revoke key"
      pendingLabel="Revoking"
      onConfirm={revokeKey}
    />
  );
}
