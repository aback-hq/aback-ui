"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

export function ButtonLoadingExample() {
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    // Replace the wait with your request.
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setSaving(false);
  }

  return (
    <Button loading={saving} loadingText="Saving" onClick={save}>
      Save changes
    </Button>
  );
}
