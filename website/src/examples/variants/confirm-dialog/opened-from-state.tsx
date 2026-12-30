"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export function ConfirmDialogStateExample() {
  const [files, setFiles] = useState(["budget.csv", "contract.pdf", "logo.svg"]);
  const [target, setTarget] = useState("");
  const [open, setOpen] = useState(false);

  function ask(file: string) {
    setTarget(file);
    setOpen(true);
  }

  return (
    <div className="w-full max-w-sm">
      <ul className="divide-y divide-border border border-border">
        {files.map((file) => (
          <li key={file} className="flex items-center justify-between gap-4 px-4 py-2 text-sm">
            {file}
            <Button variant="ghost" size="sm" aria-label={`Delete ${file}`} onClick={() => ask(file)}>
              Delete
            </Button>
          </li>
        ))}
        {files.length === 0 ? <li className="px-4 py-3 text-sm">No files left.</li> : null}
      </ul>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={`Delete ${target}?`}
        description="The file is removed for everyone in this workspace."
        confirmLabel="Delete file"
        onConfirm={() => setFiles(files.filter((file) => file !== target))}
      />
    </div>
  );
}
