"use client";

import { useState } from "react";

import { Field } from "@/components/ui/field";
import { SaveBar } from "@/components/ui/save-bar";
import { Textarea } from "@/components/ui/textarea";

export function SaveBarSettingsExample() {
  const [saved, setSaved] = useState("We reply within one working day.");
  const [draft, setDraft] = useState(saved);
  const [pending, setPending] = useState(false);

  async function save() {
    setPending(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setSaved(draft);
    setPending(false);
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Field label="Automatic reply" description="Edit the text to see the bar.">
        <Textarea value={draft} onChange={(event) => setDraft(event.target.value)} />
      </Field>
      <SaveBar
        dirty={draft !== saved}
        pending={pending}
        saveDisabled={!draft.trim()}
        onSave={save}
        onDiscard={() => setDraft(saved)}
        // Off in this preview only, so it does not hold you on the page.
        warnBeforeUnload={false}
      />
    </div>
  );
}
