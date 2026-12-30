"use client";

import * as React from "react";
import { IconAlertCircle, IconCheck, IconPlayerStop } from "@tabler/icons-react";

import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";
import { Progress } from "./progress";

export type TaskProgressStatus = "running" | "done" | "error" | "cancelled";

/** Screen readers hear about a running task at most this often. */
const ANNOUNCE_EVERY_MS = 3000;

/** "0:42", "12:05", "1:02:09". */
function formatClock(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  const pad = (part: number) => String(part).padStart(2, "0");
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds % 60)}`
    : `${minutes}:${pad(seconds % 60)}`;
}

const defaultElapsed = (ms: number) => `${formatClock(ms)} elapsed`;

/**
 * Cancel and Try again come and go with the status. One that goes while it has
 * focus gives it to the panel, not to the other button: a second press of
 * Enter would otherwise start the task that was just cancelled.
 */
function ActionButton(props: ButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null);

  React.useLayoutEffect(() => {
    const button = ref.current;
    const panel = button?.closest<HTMLElement>("[data-slot=task-progress]");
    return () => {
      // Still focused here, and gone by the microtask.
      if (button !== document.activeElement) return;
      queueMicrotask(() => {
        if (document.activeElement === document.body) panel?.focus();
      });
    };
  }, []);

  return <Button ref={ref} type="button" variant="outline" size="sm" {...props} />;
}

export interface TaskProgressProps extends Omit<React.ComponentProps<"div">, "title" | "children"> {
  /** The task, such as "Compressing holiday.mp4". Names the panel and the bar. */
  title: string;
  /** What is happening now, such as "Reading the file". */
  stage?: string;
  /** Percent complete, from 0 to 100. Leave it out while that is not known. */
  value?: number | null;
  /** Figures under the bar, such as "12 of 40 files, about 2 minutes left". */
  detail?: React.ReactNode;
  status?: TaskProgressStatus;
  /** Why the task failed. Shown and announced while `status` is "error". */
  error?: React.ReactNode;
  /** Shows Cancel while the task is running. */
  onCancel?: () => void;
  /** Shows Try again after the task failed or was cancelled. */
  onRetry?: () => void;
  /** Milliseconds since the task started. The panel does not keep time itself. */
  elapsed?: number;
  /** Writes `elapsed`. Defaults to "1:05 elapsed". */
  formatElapsed?: (ms: number) => string;
  cancelLabel?: React.ReactNode;
  retryLabel?: React.ReactNode;
  /** The word for each way a task ends. Shown in place of the stage, and announced. */
  doneLabel?: string;
  errorLabel?: string;
  cancelledLabel?: string;
}

/**
 * One long-running job: compressing, exporting, importing. Shows the stage, a
 * bar, the percentage, and Cancel, then says how it ended. Announcements are
 * rationed while it runs (tens of percent, at most one every three seconds),
 * and the end is always announced.
 */
function TaskProgress({
  title,
  stage,
  value,
  detail,
  status = "running",
  error,
  onCancel,
  onRetry,
  elapsed,
  formatElapsed = defaultElapsed,
  cancelLabel = "Cancel",
  retryLabel = "Try again",
  doneLabel = "Done",
  errorLabel = "Failed",
  cancelledLabel = "Cancelled",
  className,
  ...props
}: TaskProgressProps) {
  const titleId = React.useId();

  const running = status === "running";
  // Rounded down, so 100% only ever means finished.
  const percent =
    typeof value === "number" && Number.isFinite(value)
      ? Math.floor(Math.min(Math.max(value, 0), 100))
      : null;
  // A task that stopped keeps its bar where it was. It must not keep moving.
  const filled = status === "done" ? 100 : running ? percent : (percent ?? 0);
  const ending = { running: null, done: doneLabel, error: errorLabel, cancelled: cancelledLabel }[status];

  const message =
    ending === null
      ? [title, stage, percent === null ? null : `${Math.floor(percent / 10) * 10}%`].filter(Boolean).join(", ")
      : `${title}: ${ending}`;
  const [announced, setAnnounced] = React.useState("");
  const spokeAt = React.useRef(Number.NEGATIVE_INFINITY);
  // A task that had already ended when the page opened is not news.
  const started = React.useRef(false);

  React.useEffect(() => {
    if (running) started.current = true;
    if (!started.current) return;
    const wait = running ? Math.max(0, spokeAt.current + ANNOUNCE_EVERY_MS - Date.now()) : 0;
    const timer = setTimeout(() => {
      // After an ending the next run may speak straight away.
      spokeAt.current = running ? Date.now() : Number.NEGATIVE_INFINITY;
      setAnnounced(message);
    }, wait);
    return () => clearTimeout(timer);
  }, [message, running]);

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      tabIndex={-1}
      data-slot="task-progress"
      data-status={status}
      className={cn(
        "relative flex w-full min-w-0 flex-col gap-3 border border-border bg-card p-4 text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-focus-ring",
        className,
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <p id={titleId} data-slot="task-progress-title" className="text-sm font-medium break-words text-foreground">
            {title}
          </p>
          {ending !== null ? (
            <p
              data-slot="task-progress-ending"
              className={cn(
                "flex items-center gap-1.5 text-xs font-medium",
                status === "done" && "text-success",
                status === "error" && "text-danger",
                status === "cancelled" && "text-muted-foreground",
              )}
            >
              {status === "done" ? (
                <IconCheck aria-hidden="true" className="size-3.5 shrink-0" />
              ) : status === "error" ? (
                <IconAlertCircle aria-hidden="true" className="size-3.5 shrink-0" />
              ) : (
                <IconPlayerStop aria-hidden="true" className="size-3.5 shrink-0" />
              )}
              {ending}
            </p>
          ) : stage ? (
            <p data-slot="task-progress-stage" className="text-xs break-words text-muted-foreground">
              {stage}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center gap-3">
          {running && percent !== null ? (
            // The bar already says the number to assistive technology.
            <span
              aria-hidden="true"
              data-slot="task-progress-value"
              className="text-sm font-medium text-foreground tabular-nums"
            >
              {percent}%
            </span>
          ) : null}
          {running && onCancel ? (
            <ActionButton key="cancel" onClick={onCancel}>
              {cancelLabel}
            </ActionButton>
          ) : null}
          {(status === "error" || status === "cancelled") && onRetry ? (
            <ActionButton key="retry" onClick={onRetry}>
              {retryLabel}
            </ActionButton>
          ) : null}
        </div>
      </div>

      <Progress
        // A new bar once there is a number, so the moving one does not shrink back to it.
        key={filled === null ? "moving" : "measured"}
        value={filled}
        aria-labelledby={titleId}
        indicatorClassName={cn(
          status === "done" && "bg-success",
          status === "error" && "bg-danger",
          status === "cancelled" && "bg-muted-foreground",
        )}
      />

      {detail || elapsed !== undefined ? (
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground tabular-nums">
          <div data-slot="task-progress-detail" className="min-w-0">
            {detail}
          </div>
          {elapsed !== undefined ? (
            <span data-slot="task-progress-elapsed" className="shrink-0">
              {formatElapsed(elapsed)}
            </span>
          ) : null}
        </div>
      ) : null}

      {status === "error" && error ? (
        <p role="alert" data-slot="task-progress-error" className="text-sm break-words text-danger">
          {error}
        </p>
      ) : null}

      <span role="status" className="sr-only">
        {announced}
      </span>
    </div>
  );
}

export { TaskProgress };
