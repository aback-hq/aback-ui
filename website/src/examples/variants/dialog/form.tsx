"use client";

import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function DialogFormExample() {
  const [open, setOpen] = useState(false);
  const [folder, setFolder] = useState("Invoices");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFolder(String(new FormData(event.currentTarget).get("folder")));
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Rename {folder}</Button>
      </DialogTrigger>
      <DialogContent size="sm" aria-describedby={undefined}>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Rename folder</DialogTitle>
          </DialogHeader>
          <Field label="Folder name">
            <Input name="folder" defaultValue={folder} required />
          </Field>
          <DialogFooter>
            <Button type="submit">Rename</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
