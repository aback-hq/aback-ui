"use client";

import * as React from "react";
import { IconAlertCircle } from "@tabler/icons-react";

import { cn } from "../lib/utils";
import { Button } from "./button";

/**
 * Asks the browser to confirm before the page unloads (a reload, a closed
 * tab, a typed address) while `when` is true. Browsers show their own
 * message; the text cannot be changed. In-app navigation is the router's
 * job: block it with your router's own API.
 */
function useBeforeUnload(when: boolean) {
  React.useEffect(() => {
    if (!when) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Older browsers need a return value to show the prompt.
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [when]);
}

export interface SaveBarProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** There are changes that have not been saved. The bar shows while this is true or there is an error. */
  dirty: boolean;
  /** The save is running. */
  pending?: boolean;
  /** Why the last save failed. Shown in place of the message and announced. */
  error?: React.ReactNode;
  onSave: () => void;
  /** Puts the form back. Leave it out to hide the Discard button. */
  onDiscard?: () => void;
  message?: React.ReactNode;
  /** Announced after a save finishes cleanly. */
  savedMessage?: string;
  /** Accessible name of the bar, for translation. */
  regionLabel?: string;
  saveLabel?: React.ReactNode;
  savingLabel?: React.ReactNode;
  discardLabel?: React.ReactNode;
  /** Keeps Save disabled, for example while the form is invalid. */
  saveDisabled?: boolean;
  /** Asks before the page unloads while there are unsaved changes. */
  warnBeforeUnload?: boolean;
}

/**
 * The bar that appears when a settings form has unsaved changes, with Save
 * and Discard. It sticks to the bottom of its scroll container, is a named
 * region, and announces its state: unsaved, failed, and saved. It does not
 * know about your router; pair it with your router's navigation blocker.
 */
function SaveBar({
  dirty,
  pending = false,
  error,
  onSave,
  onDiscard,
  message = "You have unsaved changes",
  savedMessage = "Changes saved",
  regionLabel = "Unsaved changes",
  saveLabel = "Save changes",
  savingLabel = "Saving",
  discardLabel = "Discard",
  saveDisabled = false,
  warnBeforeUnload = true,
  className,
  ...props
}: SaveBarProps) {
  useBeforeUnload(warnBeforeUnload && dirty);

  // "Saved" is announced when a save finishes clean, and forgotten as soon
  // as there is something to save again. Derived during render, not in an effect.
  // `dirty` often clears a render or two after `pending`, when fresh data
  // arrives, so a finished save waits a moment for it.
  const [saved, setSaved] = React.useState(false);
  const [settling, setSettling] = React.useState(false);
  const [wasPending, setWasPending] = React.useState(pending);
  if (pending !== wasPending) {
    setWasPending(pending);
    setSettling(wasPending && !pending && !error);
  }
  if (settling && error) setSettling(false);
  if (settling && !dirty && !error) {
    setSettling(false);
    setSaved(true);
  }
  if (saved && (dirty || error)) setSaved(false);

  React.useEffect(() => {
    if (!settling) return;
    const timer = setTimeout(() => setSettling(false), 1500);
    return () => clearTimeout(timer);
  }, [settling]);

  const visible = dirty || Boolean(error);
  const status = error ? null : dirty ? message : saved ? savedMessage : null;

  return (
    <>
      {/* Mounted even while the bar is hidden, so screen readers hear each change. */}
      <span role="status" aria-live="polite" className="sr-only">
        {typeof status === "string" ? status : null}
      </span>
      <div
        role="region"
        aria-label={regionLabel}
        data-slot="save-bar"
        data-state={visible ? "visible" : "hidden"}
        hidden={!visible}
        className={cn(
          "sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-3 border border-border bg-card px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-lg",
          // The class as well as the attribute: `flex` would otherwise override `hidden`.
          !visible && "hidden",
          className,
        )}
        {...props}
      >
        <div className="min-w-0 text-sm">
          {error ? (
            <p role="alert" className="flex items-start gap-2 text-danger">
              <IconAlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </p>
          ) : (
            <p className="font-medium text-foreground">{message}</p>
          )}
        </div>
        <div className="flex shrink-0 gap-2">
          {onDiscard ? (
            <Button type="button" variant="ghost" onClick={onDiscard} disabled={pending || !dirty}>
              {discardLabel}
            </Button>
          ) : null}
          <Button
            type="button"
            onClick={onSave}
            loading={pending}
            loadingText={savingLabel}
            disabled={!dirty || saveDisabled}
          >
            {saveLabel}
          </Button>
        </div>
      </div>
    </>
  );
}

export { SaveBar, useBeforeUnload };
