"use client";

import * as React from "react";
import { IconCalendar, IconX } from "@tabler/icons-react";
import type { DateRange } from "react-day-picker";

import { cn } from "../lib/utils";
import { Button } from "./button";
import { Calendar, formatCalendarDate } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const noSubscribe = () => () => {};

/**
 * The visitor's language is only known in the browser. Until the page is
 * running the date is written in en-US, so it matches the server's.
 */
function useDateLocale(locale?: string) {
  const hydrated = React.useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  return locale ?? (hydrated ? undefined : "en-US");
}

/**
 * A label replaces a button's own text as its name, which would hide the
 * chosen date from a screen reader. Listing the value as the description as
 * well means "Start date, Oct 24, 2026" is heard whole.
 */
function describe(valueId: string, hasValue: boolean, describedBy?: string) {
  return [hasValue ? valueId : null, describedBy].filter(Boolean).join(" ") || undefined;
}

function selectionBounds(min?: Date, max?: Date) {
  const matchers = [];
  if (min) matchers.push({ before: min });
  if (max) matchers.push({ after: max });
  return matchers.length > 0 ? matchers : undefined;
}

export interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  /** Reject dates before this day. */
  min?: Date;
  /** Reject dates after this day. */
  max?: Date;
  disabled?: boolean;
  /**
   * Lets the visitor empty the field, from a "Clear" action or by choosing the
   * selected day again. Defaults to `true`.
   */
  clearable?: boolean;
  /** Text of the clear action, for translation. */
  clearLabel?: string;
  /** Locale used for the trigger label, for example `en-GB`. */
  locale?: string;
  /** Replace the default `Oct 24, 2026` label. */
  format?: (date: Date) => string;
  /** Month shown before the visitor picks a date. */
  defaultMonth?: Date;
  id?: string;
  /** Renders a hidden input so the value submits with a native form. */
  name?: string;
  className?: string;
  align?: "start" | "center" | "end";
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  "aria-required"?: React.AriaAttributes["aria-required"];
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

/**
 * A date field: a button that opens a calendar in a popover.
 *
 * The trigger is a real button, so the field is reachable and operable by
 * keyboard. Selecting a day closes the popover and returns focus to the
 * trigger; Escape closes without changing the value. When `name` is set, a
 * hidden input carries the `yyyy-mm-dd` value into native form submission.
 */
function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  min,
  max,
  disabled,
  clearable = true,
  clearLabel = "Clear date",
  locale,
  format,
  defaultMonth,
  id,
  name,
  className,
  align = "start",
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const valueId = React.useId();
  const dateLocale = useDateLocale(locale);
  const label = value ? (format ? format(value) : formatCalendarDate(value, dateLocale)) : placeholder;

  function select(date: Date | undefined) {
    onChange?.(date);
    if (date) setOpen(false);
  }

  return (
    <div data-slot="date-picker" className={cn("relative w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-describedby={describe(valueId, Boolean(value), ariaDescribedBy)}
            aria-invalid={ariaInvalid}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            className={cn(
              "w-full justify-start gap-2 font-normal aria-invalid:border-destructive",
              !value && "text-muted-foreground",
            )}
          >
            <IconCalendar aria-hidden="true" className="size-4 shrink-0" />
            <span id={valueId} className="truncate">
              {label}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align={align} aria-label="Choose a date" className="w-auto p-0">
          <Calendar
            mode="single"
            // Without this, choosing the selected day again empties the field.
            {...(clearable ? {} : { required: true })}
            selected={value}
            onSelect={select}
            defaultMonth={value ?? defaultMonth}
            disabled={selectionBounds(min, max)}
            autoFocus
          />
          {clearable && value ? (
            <div className="border-t border-border p-1">
              <button
                type="button"
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring"
                onClick={() => {
                  onChange?.(undefined);
                  setOpen(false);
                }}
              >
                <IconX aria-hidden="true" className="size-3.5" />
                {clearLabel}
              </button>
            </div>
          ) : null}
        </PopoverContent>
      </Popover>
      {name ? <input type="hidden" name={name} value={value ? toIsoDate(value) : ""} /> : null}
    </div>
  );
}

export interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  placeholder?: string;
  min?: Date;
  max?: Date;
  disabled?: boolean;
  clearable?: boolean;
  /** Text of the clear action, for translation. */
  clearLabel?: string;
  locale?: string;
  format?: (date: Date) => string;
  /** Number of months shown side by side on wide screens. Defaults to `1`. */
  numberOfMonths?: number;
  defaultMonth?: Date;
  id?: string;
  className?: string;
  align?: "start" | "center" | "end";
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  "aria-required"?: React.AriaAttributes["aria-required"];
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

/**
 * A range field for reports, filters, and booking windows.
 *
 * The popover stays open until both ends are chosen, so the visitor can see
 * the in-progress range. A completed range is announced through the calendar
 * grid's `aria-multiselectable` and per-day selected state.
 */
function DateRangePicker({
  value,
  onChange,
  placeholder = "Pick a date range",
  min,
  max,
  disabled,
  clearable = true,
  clearLabel = "Clear range",
  locale,
  format,
  numberOfMonths = 1,
  defaultMonth,
  id,
  className,
  align = "start",
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);
  const valueId = React.useId();
  const dateLocale = useDateLocale(locale);
  const formatOne = (date: Date) => (format ? format(date) : formatCalendarDate(date, dateLocale));

  const sameDay =
    value?.from && value.to ? value.from.toDateString() === value.to.toDateString() : false;
  const label = value?.from
    ? value.to && !sameDay
      ? `${formatOne(value.from)} - ${formatOne(value.to)}`
      : formatOne(value.from)
    : placeholder;

  function select(range: DateRange | undefined) {
    onChange?.(range);
    // The first click sets only the start, so the calendar stays open for the end.
    if (range?.from && range.to) setOpen(false);
  }

  return (
    <div data-slot="date-range-picker" className={cn("relative w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-describedby={describe(valueId, Boolean(value?.from), ariaDescribedBy)}
            aria-invalid={ariaInvalid}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            className={cn(
              "w-full justify-start gap-2 font-normal aria-invalid:border-destructive",
              !value?.from && "text-muted-foreground",
            )}
          >
            <IconCalendar aria-hidden="true" className="size-4 shrink-0" />
            <span id={valueId} className="truncate">
              {label}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align={align} aria-label="Choose a date range" className="w-auto p-0">
          <Calendar
            mode="range"
            // A click after a finished range starts a new one, instead of
            // stretching the old one to the new day.
            resetOnSelect
            {...(clearable ? {} : { required: true })}
            selected={value}
            onSelect={select}
            defaultMonth={value?.from ?? defaultMonth}
            numberOfMonths={numberOfMonths}
            disabled={selectionBounds(min, max)}
            autoFocus
          />
          {clearable && value?.from ? (
            <div className="border-t border-border p-1">
              <button
                type="button"
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring"
                onClick={() => {
                  onChange?.(undefined);
                  setOpen(false);
                }}
              >
                <IconX aria-hidden="true" className="size-3.5" />
                {clearLabel}
              </button>
            </div>
          ) : null}
        </PopoverContent>
      </Popover>
    </div>
  );
}

export { DatePicker, DateRangePicker };
