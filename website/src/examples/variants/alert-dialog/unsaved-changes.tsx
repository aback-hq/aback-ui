"use client";

import { useState } from "react";

import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

export function AlertDialogUnsavedExample() {
  const [draft, setDraft] = useState("Thanks for the report. We are looking into it.");
  const [asking, setAsking] = useState(false);

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Field label="Reply">
        <Textarea value={draft} onChange={(event) => setDraft(event.target.value)} />
      </Field>
      <Button variant="outline" className="self-start" disabled={!draft} onClick={() => setAsking(true)}>
        Discard
      </Button>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard this reply?</AlertDialogTitle>
            <AlertDialogDescription>Your draft is not saved anywhere else.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep writing</AlertDialogCancel>
            <AlertDialogAction onClick={() => setDraft("")}>Discard reply</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
