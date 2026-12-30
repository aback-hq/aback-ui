"use client";

import { useState } from "react";
import { IconDotsVertical, IconPencil, IconTrash } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function DropdownMenuDestructiveExample() {
  const [name, setName] = useState("Untitled board");
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="flex items-center gap-2 text-sm">
      {name}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${name}`}>
            <IconDotsVertical aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onSelect={() => setName("Launch plan")}>
            <IconPencil aria-hidden="true" /> Rename to Launch plan
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => setConfirming(true)}>
            <IconTrash aria-hidden="true" /> Delete board
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title={`Delete ${name}?`}
        confirmLabel="Delete board"
        onConfirm={() => setName("Deleted board")}
      />
    </div>
  );
}
