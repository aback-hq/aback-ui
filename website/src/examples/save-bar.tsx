"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SaveBar } from "@/components/ui/save-bar";
import { Switch } from "@/components/ui/switch";

type Settings = { name: string; digest: boolean };

const initial: Settings = { name: "Northwind", digest: true };

export function SaveBarExample() {
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = draft.name !== saved.name || draft.digest !== saved.digest;

  async function save() {
    setPending(true);
    setError(null);
    await new Promise((resolve) => setTimeout(resolve, 800));
    if (!draft.name.trim()) {
      setError("A workspace needs a name.");
    } else {
      setSaved(draft);
    }
    setPending(false);
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-6 border border-border bg-card p-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="save-bar-name">Workspace name</Label>
        <Input
          id="save-bar-name"
          value={draft.name}
          onChange={(event) => setDraft({ ...draft, name: event.target.value })}
        />
      </div>
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="save-bar-digest">Weekly digest</Label>
        <Switch
          id="save-bar-digest"
          checked={draft.digest}
          onCheckedChange={(digest) => setDraft({ ...draft, digest })}
        />
      </div>
      {/* The preview should not hold you on the page, so the unload prompt is off here. */}
      <SaveBar
        dirty={dirty}
        pending={pending}
        error={error}
        onSave={save}
        onDiscard={() => {
          setDraft(saved);
          setError(null);
        }}
        warnBeforeUnload={false}
        className="-mx-5 -mb-5 border-x-0 border-b-0 shadow-none"
      />
      {dirty ? null : <p className="text-xs text-muted-foreground">Change the name or the switch to see the bar.</p>}
    </div>
  );
}
