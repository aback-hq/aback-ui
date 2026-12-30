"use client";

import { useState } from "react";

import { Listbox, ListboxContent, ListboxItem, ListboxTrigger, ListboxValue } from "@/components/ui/listbox";

export function ListboxInRowExample() {
  const [role, setRole] = useState("editor");

  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-4 border border-border px-4 py-2.5 text-sm">
      <span>
        Emil Varga
        <span className="block text-xs text-muted-foreground">
          {role === "viewer" ? "Can read" : "Can read and change"} this project
        </span>
      </span>
      <Listbox value={role} onValueChange={setRole} aria-label="Role for Emil Varga">
        <ListboxTrigger size="sm" className="w-28">
          <ListboxValue />
        </ListboxTrigger>
        <ListboxContent align="end">
          <ListboxItem value="viewer">Viewer</ListboxItem>
          <ListboxItem value="editor">Editor</ListboxItem>
        </ListboxContent>
      </Listbox>
    </div>
  );
}
