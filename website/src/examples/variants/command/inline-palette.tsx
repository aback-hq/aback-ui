"use client";

import { useState } from "react";
import { IconFolderPlus, IconMoon, IconSun, IconUserPlus } from "@tabler/icons-react";

import {
  Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, commandFilter,
} from "@/components/ui/command";

export function CommandInlineExample() {
  const [last, setLast] = useState("Nothing has run yet.");

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <Command label="Workspace commands" filter={commandFilter} className="h-auto border border-border">
        <CommandInput placeholder="Try team or appearance" />
        <CommandList>
          <CommandEmpty>No command matches that search.</CommandEmpty>
          <CommandGroup heading="Workspace">
            <CommandItem keywords={["New project", "create"]} onSelect={() => setLast("Created a project.")}>
              <IconFolderPlus aria-hidden="true" /> New project
            </CommandItem>
            <CommandItem keywords={["Invite people", "team"]} onSelect={() => setLast("Sent an invite.")}>
              <IconUserPlus aria-hidden="true" /> Invite people
            </CommandItem>
          </CommandGroup>
          <CommandGroup heading="Theme">
            <CommandItem keywords={["Light", "appearance"]} onSelect={() => setLast("Chose light.")}>
              <IconSun aria-hidden="true" /> Light
            </CommandItem>
            <CommandItem keywords={["Dark", "appearance"]} onSelect={() => setLast("Chose dark.")}>
              <IconMoon aria-hidden="true" /> Dark
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
      <p role="status" className="text-xs text-muted-foreground">
        {last}
      </p>
    </div>
  );
}
