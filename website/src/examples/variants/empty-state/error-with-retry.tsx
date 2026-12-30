"use client";

import { useState } from "react";
import { IconCloudOff } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export function EmptyStateErrorExample() {
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(1);

  async function retry() {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setAttempts(attempts + 1);
    setLoading(false);
  }

  return (
    <EmptyState
      role="alert"
      className="w-full max-w-lg"
      icon={<IconCloudOff aria-hidden="true" />}
      title="Reports did not load"
      description={`The server did not answer. Attempts: ${attempts}.`}
      action={
        <Button variant="outline" loading={loading} loadingText="Trying again" onClick={retry}>
          Try again
        </Button>
      }
    />
  );
}
