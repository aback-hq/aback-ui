"use client";

import * as React from "react";
import { IconAlertCircle } from "@tabler/icons-react";

import { cn } from "../lib/utils";
import { Alert, AlertDescription } from "./alert";
import { Button } from "./button";
import {
  Dialog,
  DialogBody,
  DialogContent,
  type DialogContentProps,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./dialog";

export interface FormDialogProps {
  /** The element that opens the dialog, such as a Button. */
  trigger?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** The fields. Give each one a `name` to find it in the form data. */
  children?: React.ReactNode;
  /** The widest the dialog gets: 384, 512, 672, or 896 pixels. */
  size?: DialogContentProps["size"];
  /** The submit button's label. Name the action, such as "Create project". */
  submitLabel?: React.ReactNode;
  /** Replaces the submit label while `onSubmit` runs. */
  pendingLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  /** Accessible name of the close button in the corner. */
  closeLabel?: string;
  /** Keeps the form from being submitted, for example until it is valid. */
  submitDisabled?: boolean;
  /**
   * Runs when the form is submitted and its native validation passes. The
   * dialog closes when it resolves, stays open if it returns `false`, and
   * shows the message of anything it throws.
   */
  onSubmit: (
    data: FormData,
    event: React.FormEvent<HTMLFormElement>,
  ) => void | boolean | Promise<void | boolean>;
  /** Shown when `onSubmit` throws something that is not an Error with a message. */
  errorMessage?: string;
  /** Asks before the dialog closes and loses what was entered in it. */
  guardUnsaved?: boolean;
  /** The question `guardUnsaved` asks. */
  unsavedMessage?: React.ReactNode;
  keepEditingLabel?: React.ReactNode;
  discardLabel?: React.ReactNode;
  className?: string;
}

/**
 * A short form in a dialog: create, rename, invite. The header and the
 * buttons stay in view while the fields scroll between them. While the submit
 * runs the dialog cannot be dismissed; if it fails, the error shows above the
 * buttons and what was entered is still there. Everything resets each time it
 * opens.
 */
function FormDialog({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  size,
  closeLabel,
  guardUnsaved = false,
  className,
  ...body
}: FormDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [pending, setPending] = React.useState(false);
  const [asking, setAsking] = React.useState(false);
  const hasEditsRef = React.useRef(() => false);
  const lastFieldRef = React.useRef<HTMLElement>(null);
  const open = openProp ?? uncontrolledOpen;

  function setOpen(next: boolean) {
    if (openProp === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  }

  // Escape, a press outside, Cancel, and the close button all come through here.
  function requestClose() {
    if (pending || asking) return;
    if (guardUnsaved && hasEditsRef.current()) setAsking(true);
    else setOpen(false);
  }

  function keepEditing() {
    setAsking(false);
    lastFieldRef.current?.focus();
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : requestClose())}>
      {trigger ? <DialogTrigger asChild>{trigger}</DialogTrigger> : null}
      <DialogContent
        data-slot="form-dialog"
        size={size}
        closeLabel={closeLabel}
        showCloseButton={!pending && !asking}
        onEscapeKeyDown={(event) => {
          // A second Escape answers the question the careful way.
          if (!asking) return;
          event.preventDefault();
          keepEditing();
        }}
        // The form sits between the panel and its DialogBody, so the panel
        // cannot tell by itself that only the body should scroll.
        className={cn("flex flex-col overflow-hidden", className)}
      >
        {/* Mounted only while open, so entries and errors never carry over. */}
        <FormDialogBody
          {...body}
          hasEditsRef={hasEditsRef}
          lastFieldRef={lastFieldRef}
          pending={pending}
          setPending={setPending}
          asking={asking}
          setAsking={setAsking}
          keepEditing={keepEditing}
          requestClose={requestClose}
          close={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

interface FormDialogBodyProps
  extends Omit<
    FormDialogProps,
    "trigger" | "open" | "defaultOpen" | "onOpenChange" | "size" | "closeLabel" | "guardUnsaved" | "className"
  > {
  hasEditsRef: React.RefObject<() => boolean>;
  lastFieldRef: React.RefObject<HTMLElement | null>;
  pending: boolean;
  setPending: (pending: boolean) => void;
  asking: boolean;
  setAsking: (asking: boolean) => void;
  keepEditing: () => void;
  requestClose: () => void;
  close: () => void;
}

function FormDialogBody({
  title,
  description,
  children,
  submitLabel = "Save",
  pendingLabel,
  cancelLabel = "Cancel",
  submitDisabled = false,
  onSubmit,
  errorMessage = "That did not work. Try again.",
  unsavedMessage = "Discard what you entered?",
  keepEditingLabel = "Keep editing",
  discardLabel = "Discard",
  hasEditsRef,
  lastFieldRef,
  pending,
  setPending,
  asking,
  setAsking,
  keepEditing,
  requestClose,
  close,
}: FormDialogBodyProps) {
  const questionId = React.useId();
  const form = React.useRef<HTMLFormElement>(null);
  const keepButton = React.useRef<HTMLButtonElement>(null);
  const changed = React.useRef(false);
  const mounted = React.useRef(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    // Change events miss a control that keeps its value in a hidden input,
    // such as a Combobox, so the entries are compared as well.
    const before = entries(form.current);
    hasEditsRef.current = () => changed.current || entries(form.current) !== before;
    mounted.current = true;
    return () => {
      mounted.current = false;
      hasEditsRef.current = () => false;
      setPending(false);
      setAsking(false);
    };
  }, [hasEditsRef, setPending, setAsking]);

  React.useEffect(() => {
    if (!asking) return;
    // After the press outside that asked, which would take focus away again.
    const timer = setTimeout(() => keepButton.current?.focus());
    return () => clearTimeout(timer);
  }, [asking]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || submitDisabled) return;
    setPending(true);
    setAsking(false);
    setError(null);
    let failure: string | null = null;
    let result: void | boolean = false;
    try {
      result = await onSubmit(new FormData(event.currentTarget), event);
    } catch (caught) {
      failure = caught instanceof Error && caught.message ? caught.message : errorMessage;
    }
    // Closed from outside in the meantime: a later opening is not ours to close.
    if (!mounted.current) return;
    setPending(false);
    setError(failure);
    if (failure === null && result !== false) close();
  }

  return (
    <form
      ref={form}
      data-slot="form-dialog-form"
      aria-busy={pending || undefined}
      onSubmit={submit}
      onChange={() => {
        changed.current = true;
        setAsking(false);
      }}
      className="flex min-h-0 flex-1 flex-col gap-4"
    >
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        {description ? (
          <DialogDescription asChild>
            <div>{description}</div>
          </DialogDescription>
        ) : null}
      </DialogHeader>

      <DialogBody
        className="flex flex-col gap-4"
        onFocus={(event) => {
          lastFieldRef.current = event.target;
        }}
      >
        {children}
      </DialogBody>

      {error ? (
        <Alert variant="destructive" role="alert">
          <IconAlertCircle aria-hidden="true" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {asking ? (
        <DialogFooter
          role="group"
          aria-labelledby={questionId}
          data-slot="form-dialog-unsaved"
          className="sm:items-center"
        >
          <p id={questionId} className="min-w-0 text-sm font-medium break-words max-sm:order-last sm:mr-auto">
            {unsavedMessage}
          </p>
          <Button ref={keepButton} variant="outline" type="button" onClick={keepEditing}>
            {keepEditingLabel}
          </Button>
          <Button variant="destructive" type="button" onClick={close}>
            {discardLabel}
          </Button>
        </DialogFooter>
      ) : (
        <DialogFooter>
          <Button variant="outline" type="button" disabled={pending} onClick={requestClose}>
            {cancelLabel}
          </Button>
          <Button type="submit" disabled={submitDisabled} loading={pending} loadingText={pendingLabel}>
            {submitLabel}
          </Button>
        </DialogFooter>
      )}
    </form>
  );
}

/** What the form would send, as text that can be compared. */
function entries(form: HTMLFormElement | null) {
  if (!form) return "";
  return JSON.stringify(
    [...new FormData(form)].map(([name, value]) => [name, typeof value === "string" ? value : value.name]),
  );
}

export { FormDialog };
