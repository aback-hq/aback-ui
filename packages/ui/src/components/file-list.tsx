"use client";

import * as React from "react";
import {
  IconAlertCircle,
  IconArrowDown,
  IconArrowUp,
  IconCheck,
  IconFile,
  IconRefresh,
  IconX,
} from "@tabler/icons-react";

import { cn } from "../lib/utils";
import { Button, type ButtonProps } from "./button";
import { formatFileSize } from "./dropzone";
import { Progress } from "./progress";

export type FileStatus = "ready" | "uploading" | "done" | "error";

interface FileListContextValue {
  disabled: boolean;
  formatSize: (bytes: number) => string;
  announce: (message: string) => void;
  announceMove: (name: string, position: number, count: number) => void;
}

const FileListContext = React.createContext<FileListContextValue | null>(null);

const ROW = "[data-slot=file-list-item]";

/** The other rows, nearest first: the ones after this row, then the ones before it. */
function otherRows(row: HTMLElement) {
  const rows = Array.from(row.parentElement?.querySelectorAll<HTMLElement>(ROW) ?? []);
  const index = rows.indexOf(row);
  return [...rows.slice(index + 1), ...rows.slice(0, index).reverse()];
}

/** Where the row sits, from 0, and how many there are. */
function placeOf(row: HTMLElement) {
  const rows = Array.from(row.parentElement?.querySelectorAll<HTMLElement>(ROW) ?? []);
  return { index: rows.indexOf(row), count: rows.length };
}

function buttonIn(row: HTMLElement, slot: string) {
  return row.querySelector<HTMLButtonElement>(`[data-slot=${slot}]:not(:disabled)`);
}

/** Focus has fallen off the page, so moving it does not take it from anything. */
function focusIsLost() {
  return document.activeElement === null || document.activeElement === document.body;
}

/**
 * Splits a name so its end stays in view when the middle is cut: "holiday in
 * lis…ast (2).mp4" still says which file it is, and what kind.
 */
function splitFileName(name: string): [start: string, end: string] {
  const letters = Array.from(name);
  const dot = letters.lastIndexOf(".");
  const extension = dot > 0 && letters.length - dot <= 8 ? letters.length - dot : 0;
  const keep = extension + 6;
  if (letters.length <= keep) return [name, ""];
  return [letters.slice(0, -keep).join(""), letters.slice(-keep).join("")];
}

export interface FileListProps extends React.ComponentProps<"div"> {
  /** Names the list for assistive technology, such as "Files to merge". */
  label?: string;
  /** How many files there are. Defaults to the number of rows passed directly as children. */
  count?: number;
  /** Bytes in all. Shown in the header. */
  totalSize?: number;
  /** Shows "Clear all" in the header while there are rows. */
  onClear?: () => void;
  clearLabel?: React.ReactNode;
  /** More header controls, such as a sort button. */
  actions?: React.ReactNode;
  /** Writes the count. Defaults to "1 file", "3 files". */
  formatCount?: (count: number) => string;
  /** Writes every size in the list. Defaults to `formatFileSize`, such as "3.1 MB". */
  formatSize?: (bytes: number) => string;
  /** Announced after a row moves. Positions start at 1. */
  movedMessage?: (name: string, position: number, count: number) => string;
  /** Shown in the frame when there are no rows. */
  empty?: React.ReactNode;
  /** Disables every control in the list, for example while the files are being processed. */
  disabled?: boolean;
}

const defaultCount = (count: number) => `${count.toLocaleString("en-US")} ${count === 1 ? "file" : "files"}`;
const defaultMoved = (name: string, position: number, count: number) =>
  `${name} moved to position ${position} of ${count}`;

/**
 * The files someone picked, one FileListItem each, with an optional header for
 * the count, the total size, and clearing them all. Give every row a stable
 * `key`, not its index: focus follows a row by its key when rows move or go.
 */
function FileList({
  label = "Files",
  count,
  totalSize,
  onClear,
  clearLabel = "Clear all",
  actions,
  formatCount = defaultCount,
  formatSize = formatFileSize,
  movedMessage = defaultMoved,
  empty = "No files yet.",
  disabled = false,
  className,
  children,
  ...props
}: FileListProps) {
  const emptyId = React.useId();
  const listRef = React.useRef<HTMLUListElement>(null);
  const clearing = React.useRef(false);
  const rows = React.Children.toArray(children).length;
  const isEmpty = rows === 0;

  // A new object every time, so the same words are read again when they are news again.
  const [spoken, setSpoken] = React.useState({ id: 0, text: "" });
  // Several files can fail in one update. They are read together, not over each other.
  const batch = React.useRef<string[]>([]);
  const latestMoved = React.useRef(movedMessage);
  React.useEffect(() => {
    latestMoved.current = movedMessage;
    batch.current = [];
  });
  const announce = React.useCallback((message: string) => {
    batch.current.push(message);
    const text = batch.current.join(" ");
    setSpoken((current) => ({ id: current.id + 1, text }));
  }, []);

  const context = React.useMemo<FileListContextValue>(
    () => ({
      disabled,
      formatSize,
      announce,
      announceMove: (...move) => announce(latestMoved.current(...move)),
    }),
    [disabled, formatSize, announce],
  );

  // "Clear all" goes with the rows it cleared, so the list takes its focus.
  React.useEffect(() => {
    if (!clearing.current || !isEmpty) return;
    clearing.current = false;
    if (focusIsLost()) listRef.current?.focus();
  }, [isEmpty]);

  const hasHeader = count !== undefined || totalSize !== undefined || Boolean(onClear) || Boolean(actions);

  return (
    <div
      data-slot="file-list"
      className={cn("relative flex w-full min-w-0 flex-col gap-2", className)}
      {...props}
    >
      {hasHeader ? (
        <div data-slot="file-list-header" className="flex min-h-8 flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="text-xs text-muted-foreground tabular-nums">
            <span className="font-semibold text-foreground">{formatCount(count ?? rows)}</span>
            {totalSize !== undefined ? (
              <>
                <span aria-hidden="true"> · </span>
                <span className="sr-only">, </span>
                {formatSize(totalSize)}
              </>
            ) : null}
          </p>
          {actions || (onClear && !isEmpty) ? (
            <div className="ms-auto flex items-center gap-1">
              {actions}
              {onClear && !isEmpty ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  onClick={() => {
                    clearing.current = true;
                    onClear();
                  }}
                >
                  {clearLabel}
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="border border-border bg-card has-[>ul:focus-visible]:ring-2 has-[>ul:focus-visible]:ring-focus-ring">
        <ul
          ref={listRef}
          // Not a Tab stop. It takes focus when the last row goes.
          tabIndex={-1}
          aria-label={label}
          aria-describedby={isEmpty && empty ? emptyId : undefined}
          data-slot="file-list-items"
          className="divide-y divide-border outline-none"
        >
          <FileListContext.Provider value={context}>{children}</FileListContext.Provider>
        </ul>
        {isEmpty && empty ? (
          <p id={emptyId} data-slot="file-list-empty" className="px-3 py-4 text-sm text-muted-foreground">
            {empty}
          </p>
        ) : null}
      </div>

      <span role="status" className="sr-only">
        <span key={spoken.id}>{spoken.text}</span>
      </span>
    </div>
  );
}

const statusWord: Record<FileStatus, string | null> = {
  ready: null,
  uploading: "Uploading",
  done: "Done",
  error: "Failed",
};

function RowButton({ label, ...props }: ButtonProps & { label: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      className="text-muted-foreground hover:text-foreground"
      {...props}
    />
  );
}

export interface FileListItemProps extends Omit<React.ComponentProps<"li">, "children"> {
  /** The file name. A long one is cut in the middle, so its end stays in view. */
  name: string;
  /** Bytes. */
  size?: number;
  status?: FileStatus;
  /** Percent uploaded, from 0 to 100. Leave it out while that is not known. */
  progress?: number;
  /** What went wrong, and what to do about it. Shown while `status` is "error". */
  error?: React.ReactNode;
  /** The word for the status, such as "Waiting" or "Compressing". Nothing is written for "ready" unless you set it. */
  statusLabel?: string;
  /** A thumbnail or an icon. Defaults to a file icon; `null` leaves it out. */
  media?: React.ReactNode;
  /** More about the file, after its size: "12 pages", "1920 x 1080". */
  meta?: React.ReactNode;
  /** Your own controls, before the built-in ones: Download, Unlock. */
  actions?: React.ReactNode;
  onRemove?: () => void;
  /** Shows a retry button while `status` is "error". */
  onRetry?: () => void;
  /** Leave it out on the first row, where the button is drawn disabled. */
  onMoveUp?: () => void;
  /** Leave it out on the last row, where the button is drawn disabled. */
  onMoveDown?: () => void;
  /** Disables this row's built-in controls. */
  disabled?: boolean;
  /** Names of the icon buttons. Each defaults to the action and the file name, such as "Remove plan.pdf". */
  removeLabel?: string;
  moveUpLabel?: string;
  moveDownLabel?: string;
  /** The text of the retry button. Its accessible name adds the file name. */
  retryLabel?: string;
}

/**
 * One file: its name, size, and status in words, with Remove, Retry, and Move
 * up or down when you pass their handlers. Focus is never dropped: removing a
 * row moves it to the next row's Remove, and a row that moves takes it along.
 */
function FileListItem({
  name,
  size,
  status = "ready",
  progress,
  error,
  statusLabel,
  media,
  meta,
  actions,
  onRemove,
  onRetry,
  onMoveUp,
  onMoveDown,
  disabled = false,
  removeLabel = `Remove ${name}`,
  moveUpLabel = `Move ${name} up`,
  moveDownLabel = `Move ${name} down`,
  retryLabel = "Retry",
  className,
  ref,
  ...props
}: FileListItemProps) {
  const list = React.useContext(FileListContext);
  const rowRef = React.useRef<HTMLLIElement>(null);
  React.useImperativeHandle(ref, () => rowRef.current!);

  const locked = disabled || Boolean(list?.disabled);
  const formatSize = list?.formatSize ?? formatFileSize;
  const word = statusLabel ?? statusWord[status];
  const percent =
    status === "uploading" && typeof progress === "number" && Number.isFinite(progress)
      ? Math.floor(Math.min(Math.max(progress, 0), 100))
      : null;
  const failed = status === "error";
  const [start, end] = splitFileName(name);

  // Before the row leaves the page it still knows its neighbours; just after,
  // the nearest one left takes the focus the row had.
  React.useLayoutEffect(() => {
    const row = rowRef.current;
    return () => {
      if (!row?.contains(document.activeElement)) return;
      const next = otherRows(row);
      const items = row.parentElement;
      queueMicrotask(() => {
        if (!focusIsLost()) return;
        const neighbour = next.find((other) => other.isConnected);
        if (neighbour) (buttonIn(neighbour, "file-list-item-remove") ?? neighbour).focus();
        else items?.focus();
      });
    };
  }, []);

  // A move is finished when the row turns up somewhere else.
  const move = React.useRef<{ from: number; slot: string } | null>(null);
  React.useEffect(() => {
    const row = rowRef.current;
    const started = move.current;
    if (!row || !started) return;
    const { index, count } = placeOf(row);
    if (index === started.from) return;
    move.current = null;
    if (focusIsLost() || row.contains(document.activeElement)) {
      // At either end the button that was pressed is disabled, so its partner takes over.
      const button = buttonIn(row, started.slot) ?? buttonIn(row, "file-list-item-up") ?? buttonIn(row, "file-list-item-down");
      (button ?? row).focus();
    }
    list?.announceMove(name, index + 1, count);
  });

  function startMove(slot: string, action?: () => void) {
    if (rowRef.current) move.current = { from: placeOf(rowRef.current).index, slot };
    action?.();
  }

  // A failure is announced; a finished file is not, or fifty of them would talk without a break.
  const wasFailed = React.useRef(failed);
  const retried = React.useRef(false);
  React.useEffect(() => {
    const row = rowRef.current;
    if (failed && !wasFailed.current && row) {
      const reason = row.querySelector("[data-slot=file-list-item-error]")?.textContent;
      list?.announce([`${name}: ${word}.`, reason].filter(Boolean).join(" "));
    }
    // Retry goes when it is pressed. The row keeps its place.
    if (!failed && wasFailed.current && retried.current && focusIsLost()) row?.focus();
    if (!failed) retried.current = false;
    wasFailed.current = failed;
  }, [failed, list, name, word]);

  const details: React.ReactNode[] = [];
  if (size !== undefined) details.push(formatSize(size));
  if (meta) details.push(meta);
  if (word) {
    details.push(
      <span
        data-slot="file-list-item-status"
        className={cn(
          "inline-flex items-center gap-1 align-top font-medium",
          status === "done" && "text-success",
          failed && "text-danger",
        )}
      >
        {status === "done" ? <IconCheck aria-hidden="true" className="size-3.5 shrink-0" /> : null}
        {failed ? <IconAlertCircle aria-hidden="true" className="size-3.5 shrink-0" /> : null}
        {percent === null ? word : `${word} ${percent}%`}
      </span>,
    );
  }

  return (
    <li
      ref={rowRef}
      // Not a Tab stop. It takes focus when the button that had it goes away.
      tabIndex={-1}
      data-slot="file-list-item"
      data-status={status}
      className={cn(
        "relative flex items-start gap-3 px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset",
        className,
      )}
      {...props}
    >
      {media === null ? null : (
        <div
          data-slot="file-list-item-media"
          className="flex min-h-10 shrink-0 items-center justify-center text-muted-foreground [&_img]:size-10 [&_img]:bg-muted [&_img]:object-cover [&_svg:not([class*='size-'])]:size-5"
        >
          {media ?? <IconFile aria-hidden="true" />}
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex min-h-10 items-center gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span
              data-slot="file-list-item-name"
              dir="auto"
              title={name}
              className="flex w-fit max-w-full min-w-0 text-sm font-medium text-foreground"
            >
              <span className="sr-only select-none">{name}</span>
              <span aria-hidden="true" className="min-w-0 overflow-hidden text-ellipsis whitespace-pre">
                {start}
              </span>
              {end ? (
                <span aria-hidden="true" className="shrink-0 whitespace-pre">
                  {end}
                </span>
              ) : null}
            </span>
            {details.length > 0 ? (
              <span
                data-slot="file-list-item-details"
                className="block overflow-x-clip text-xs text-muted-foreground tabular-nums"
              >
                {/* Each detail brings the dot before it. One that starts a line loses its dot to the clip. */}
                <span className="-ms-3 flex flex-wrap items-center">
                  {details.map((detail, index) => (
                    <span
                      key={index}
                      className="relative ps-3 before:absolute before:start-[5px] before:top-1/2 before:size-0.5 before:-translate-y-1/2 before:bg-current"
                    >
                      {detail}
                    </span>
                  ))}
                </span>
              </span>
            ) : null}
          </div>

          {actions || onRemove || onMoveUp || onMoveDown ? (
            <div data-slot="file-list-item-actions" className="flex shrink-0 items-center">
              {actions}
              {onMoveUp || onMoveDown ? (
                <>
                  <RowButton
                    data-slot="file-list-item-up"
                    label={moveUpLabel}
                    disabled={locked || !onMoveUp}
                    onClick={() => startMove("file-list-item-up", onMoveUp)}
                  >
                    <IconArrowUp aria-hidden="true" />
                  </RowButton>
                  <RowButton
                    data-slot="file-list-item-down"
                    label={moveDownLabel}
                    disabled={locked || !onMoveDown}
                    onClick={() => startMove("file-list-item-down", onMoveDown)}
                  >
                    <IconArrowDown aria-hidden="true" />
                  </RowButton>
                </>
              ) : null}
              {onRemove ? (
                <RowButton data-slot="file-list-item-remove" label={removeLabel} disabled={locked} onClick={onRemove}>
                  <IconX aria-hidden="true" />
                </RowButton>
              ) : null}
            </div>
          ) : null}
        </div>

        {status === "uploading" ? (
          <Progress value={percent} aria-label={`${name}: ${word}`} className="h-1" />
        ) : null}
        {failed && (error || onRetry) ? (
          <div className="flex items-start justify-between gap-3">
            <span data-slot="file-list-item-error" className="min-w-0 text-xs break-words text-danger">
              {error}
            </span>
            {onRetry ? (
              <Button
                type="button"
                variant="outline"
                size="xs"
                data-slot="file-list-item-retry"
                aria-label={`${retryLabel} ${name}`}
                disabled={locked}
                onClick={() => {
                  retried.current = true;
                  onRetry();
                }}
              >
                <IconRefresh aria-hidden="true" />
                {retryLabel}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}

export { FileList, FileListItem };
