"use client";

import * as React from "react";
import { IconAlertCircle } from "@tabler/icons-react";

import { cn } from "../lib/utils";
import { Alert, AlertDescription } from "./alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "./alert-dialog";
import { Button } from "./button";
import { Input } from "./input";

export interface ConfirmDialogProps {
  /** The element that opens the dialog, such as a Button. */
  trigger?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Extra content between the description and the actions. */
  children?: React.ReactNode;
  /** The confirm button's label. Name the action, such as "Delete project". */
  confirmLabel?: React.ReactNode;
  /** Replaces the confirm label while `onConfirm` runs. */
  pendingLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  /**
   * Text the person types to unlock the action, such as the project's name.
   * Surrounding spaces are ignored; everything else must match exactly.
   */
  confirmText?: string;
  /** The label of the typing field. Defaults to "Type {confirmText} to confirm". */
  confirmTextLabel?: React.ReactNode;
  /** `destructive` colours the confirm button red. */
  variant?: "destructive" | "default";
  /**
   * Runs the action. The dialog closes when it resolves, stays open if it
   * returns `false`, and shows the message of anything it throws.
   */
  onConfirm: () => void | boolean | Promise<void | boolean>;
  /** Shown when `onConfirm` throws something that is not an Error with a message. */
  errorMessage?: string;
  className?: string;
}

/**
 * Asks before a destructive or consequential action. With `confirmText`, the
 * person types it before the action unlocks. While the action runs the
 * dialog cannot be dismissed; if it fails, the error shows in the dialog and
 * the person can try again. Typed text and errors reset every time it opens.
 */
function ConfirmDialog({
  trigger,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
  ...body
}: ConfirmDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [pending, setPending] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const open = openProp ?? uncontrolledOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        // Escape and Cancel wait for a running action to finish.
        if (!next && pending) return;
        setOpen(next);
      }}
    >
      {trigger ? <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger> : null}
      <AlertDialogContent
        data-slot="confirm-dialog"
        className={className}
        onOpenAutoFocus={(event) => {
          // With a typing field, start there instead of on Cancel.
          if (inputRef.current) {
            event.preventDefault();
            inputRef.current.focus();
          }
        }}
      >
        {/* Mounted only while open, so typed text and errors never carry over. */}
        <ConfirmDialogBody
          {...body}
          inputRef={inputRef}
          pending={pending}
          setPending={setPending}
          close={() => setOpen(false)}
        />
      </AlertDialogContent>
    </AlertDialog>
  );
}

interface ConfirmDialogBodyProps
  extends Omit<ConfirmDialogProps, "trigger" | "open" | "defaultOpen" | "onOpenChange" | "className"> {
  inputRef: React.RefObject<HTMLInputElement | null>;
  pending: boolean;
  setPending: (pending: boolean) => void;
  close: () => void;
}

function ConfirmDialogBody({
  title,
  description,
  children,
  confirmLabel = "Confirm",
  pendingLabel,
  cancelLabel = "Cancel",
  confirmText,
  confirmTextLabel,
  variant = "destructive",
  onConfirm,
  errorMessage = "That did not work. Try again.",
  inputRef,
  pending,
  setPending,
  close,
}: ConfirmDialogBodyProps) {
  const inputId = React.useId();
  const [typed, setTyped] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const locked = confirmText !== undefined && typed.trim() !== confirmText.trim();

  async function confirm(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Keeps the submit away from a form this dialog is rendered inside.
    event.stopPropagation();
    if (locked || pending) return;
    setPending(true);
    setError(null);
    try {
      const result = await onConfirm();
      setPending(false);
      if (result !== false) close();
    } catch (caught) {
      setPending(false);
      setError(caught instanceof Error && caught.message ? caught.message : errorMessage);
    }
  }

  return (
    <form onSubmit={confirm} className="flex flex-col gap-4">
      <AlertDialogHeader>
        <AlertDialogTitle>{title}</AlertDialogTitle>
        {description ? (
          <AlertDialogDescription asChild>
            <div>{description}</div>
          </AlertDialogDescription>
        ) : null}
      </AlertDialogHeader>

      {children}

      {confirmText !== undefined ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={inputId} className="text-sm font-medium text-foreground">
            {confirmTextLabel ?? (
              <>
                Type <span className="font-mono font-semibold">{confirmText}</span> to confirm
              </>
            )}
          </label>
          <Input
            ref={inputRef}
            id={inputId}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            // Read-only rather than disabled, so focus stays put while the action runs.
            readOnly={pending}
          />
        </div>
      ) : null}

      {error ? (
        <Alert variant="destructive" role="alert">
          <IconAlertCircle aria-hidden="true" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <AlertDialogFooter>
        <AlertDialogCancel type="button" disabled={pending}>
          {cancelLabel}
        </AlertDialogCancel>
        <Button
          type="submit"
          variant={variant === "destructive" ? "destructive" : "default"}
          disabled={locked}
          loading={pending}
          loadingText={pendingLabel}
          className={cn(locked && "cursor-not-allowed")}
        >
          {confirmLabel}
        </Button>
      </AlertDialogFooter>
    </form>
  );
}

export { ConfirmDialog };
