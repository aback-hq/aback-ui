"use client";

import { useState } from "react";

import { SaveBar } from "@/components/ui/save-bar";

export function SaveBarFailedExample() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();
  const [dirty, setDirty] = useState(true);

  async function save() {
    setPending(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setPending(false);
    if (error) {
      setError(undefined);
      setDirty(false);
    } else {
      setError("The server did not answer. Your changes are still here.");
    }
  }

  return (
    <div className="w-full max-w-md">
      <SaveBar
        dirty={dirty}
        pending={pending}
        error={error}
        onSave={save}
        saveLabel={error ? "Try again" : "Save changes"}
        warnBeforeUnload={false}
      />
      {dirty ? null : <p className="text-sm text-muted-foreground">Saved on the second try.</p>}
    </div>
  );
}
