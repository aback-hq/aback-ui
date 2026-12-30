"use client";

import { useState } from "react";
import { IconCheck } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import {
  CommandDialog, CommandEmpty, CommandInput, CommandItem, CommandList, commandFilter,
} from "@/components/ui/command";

const branches = ["main", "release-2026-12", "fix-invoice-totals", "new-signup-form"];

export function CommandDialogChoiceExample() {
  const [open, setOpen] = useState(false);
  const [branch, setBranch] = useState("main");

  function choose(name: string) {
    setBranch(name);
    setOpen(false);
  }

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Branch: {branch}
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Switch branch" commandProps={{ filter: commandFilter }}>
        <CommandInput placeholder="Search branches" />
        <CommandList>
          <CommandEmpty>No branch matches that search.</CommandEmpty>
          {branches.map((name) => (
            <CommandItem key={name} value={name} onSelect={() => choose(name)}>
              {name}
              {name === branch ? <IconCheck aria-label="Current branch" className="ml-auto" /> : null}
            </CommandItem>
          ))}
        </CommandList>
      </CommandDialog>
    </>
  );
}
