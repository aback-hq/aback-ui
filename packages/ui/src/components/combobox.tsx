"use client";

import * as React from "react";
import { IconCheck, IconChevronDown, IconLoader2, IconX } from "@tabler/icons-react";

import { cn } from "../lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  commandFilter,
} from "./command";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface ComboboxOption {
  value: string;
  label: string;
  /** Secondary line shown under the label in the list. */
  description?: string;
  /** A 16px icon before the label. Decorative. */
  icon?: React.ReactNode;
  disabled?: boolean;
  /** Extra words that should match the search without appearing as the label. */
  keywords?: string[];
  /** Options with the same group are listed together under it, in the order the groups first appear. */
  group?: string;
}

interface ComboboxBaseProps {
  options: ComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: React.ReactNode;
  disabled?: boolean;
  /** Adds a row that empties the field. */
  clearable?: boolean;
  clearLabel?: string;
  /**
   * Called as the person types. With `shouldFilter={false}`, load matching
   * options here. Closing the list calls it with an empty string, because the
   * search starts empty the next time.
   */
  onSearchChange?: (search: string) => void;
  /** Turn off to show `options` as given, for results that come from a server. */
  shouldFilter?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Options are being fetched. Shows a spinner in place of the empty message. */
  loading?: boolean;
  loadingMessage?: React.ReactNode;
  size?: "sm" | "default";
  /** Accessible name when there is no visible `Label` or `Field`. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  "aria-required"?: React.AriaAttributes["aria-required"];
  id?: string;
  /** Submits the value with a native form. With `multiple`, one entry per choice. */
  name?: string;
  className?: string;
  triggerClassName?: string;
  align?: "start" | "center" | "end";
}

export interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export interface ComboboxMultipleProps extends ComboboxBaseProps {
  /** Any number of choices. The list stays open while choosing. */
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps;

const toList = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value : value ? [value] : [];

function groupOptions(options: ComboboxOption[]) {
  const groups = new Map<string, ComboboxOption[]>();
  for (const option of options) {
    const name = option.group ?? "";
    groups.set(name, [...(groups.get(name) ?? []), option]);
  }
  return [...groups];
}

/**
 * A field that opens a searchable list. The trigger is a `combobox` whose
 * value is what was chosen, so a screen reader hears both the label and the
 * choice. Search ignores case and accents, and matches from the start of
 * words before the middle of them. The list opens on the current choice.
 */
function Combobox(props: ComboboxProps) {
  const {
    options,
    placeholder = "Select an option",
    searchPlaceholder = "Search",
    emptyMessage = "No matching options.",
    disabled,
    clearable = false,
    clearLabel = "Clear",
    onSearchChange,
    onOpenChange,
    shouldFilter = true,
    loading = false,
    loadingMessage = "Loading options",
    size = "default",
    id,
    name,
    className,
    triggerClassName,
    align = "start",
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    "aria-required": ariaRequired,
  } = props;

  const [open, setOpenState] = React.useState(false);
  const search = React.useRef("");
  // A server search replaces the options, so a choice can leave the list while
  // it is still the value. Its label is kept from when it was chosen.
  const [chosenLabels, setChosenLabels] = React.useState<Record<string, string>>({});
  const [uncontrolled, setUncontrolled] = React.useState(() => toList(props.defaultValue));
  const chosen = props.value !== undefined ? toList(props.value) : uncontrolled;
  const labels = chosen.map(
    (value) => options.find((option) => option.value === value)?.label ?? chosenLabels[value] ?? value,
  );

  function setOpen(next: boolean) {
    setOpenState(next);
    onOpenChange?.(next);
    if (!next && search.current) {
      search.current = "";
      onSearchChange?.("");
    }
  }

  function commit(next: string[]) {
    setUncontrolled(next);
    if (props.multiple) props.onValueChange?.(next);
    else props.onValueChange?.(next[0] ?? "");
  }

  function choose(value: string) {
    const label = options.find((option) => option.value === value)?.label;
    if (label) setChosenLabels((current) => ({ ...current, [value]: label }));
    if (!props.multiple) {
      commit([value]);
      setOpen(false);
      return;
    }
    commit(chosen.includes(value) ? chosen.filter((item) => item !== value) : [...chosen, value]);
  }

  const rows = (list: ComboboxOption[]) =>
    list.map((option) => {
      const isChosen = chosen.includes(option.value);
      return (
        <CommandItem
          key={option.value}
          value={option.value}
          keywords={[option.label, ...(option.keywords ?? [])]}
          disabled={option.disabled}
          // aria-selected marks the highlighted row, so the choice is aria-checked.
          aria-checked={isChosen}
          onSelect={() => choose(option.value)}
          className="min-h-9 px-3"
        >
          {option.icon ? (
            <span aria-hidden="true" className="flex shrink-0 text-muted-foreground">
              {option.icon}
            </span>
          ) : null}
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className={cn("truncate", isChosen && "font-medium text-link")}>{option.label}</span>
            {option.description ? (
              <span className="truncate text-xs text-muted-foreground">{option.description}</span>
            ) : null}
          </span>
          <IconCheck aria-hidden="true" className={cn("size-4 text-link", !isChosen && "invisible")} />
        </CommandItem>
      );
    });

  return (
    <div data-slot="combobox" className={cn("relative w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            role="combobox"
            data-slot="combobox-trigger"
            data-placeholder={chosen.length ? undefined : ""}
            aria-expanded={open}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            aria-invalid={ariaInvalid}
            aria-required={ariaRequired}
            disabled={disabled}
            className={cn(
              "flex w-full items-center justify-between gap-2 border border-input bg-background text-left text-sm text-foreground shadow-xs",
              size === "sm" ? "h-8 px-2.5" : "h-9 px-3",
              "outline-none transition-[color,background-color,border-color,box-shadow] duration-200",
              "hover:border-foreground/30 aria-expanded:border-ring",
              "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              "disabled:cursor-not-allowed disabled:opacity-50",
              "aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive",
              triggerClassName,
            )}
          >
            <span className={cn("min-w-0 truncate", !chosen.length && "text-muted-foreground")}>
              {chosen.length ? labels.join(", ") : placeholder}
            </span>
            <IconChevronDown
              aria-hidden="true"
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
                open && "rotate-180",
              )}
            />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align={align}
          aria-label={ariaLabelledBy ? undefined : (ariaLabel ?? placeholder)}
          aria-labelledby={ariaLabelledBy}
          className="flex w-[var(--radix-popover-trigger-width)] min-w-56 flex-col overflow-hidden p-0"
        >
          <Command
            label={ariaLabel ?? searchPlaceholder}
            filter={commandFilter}
            shouldFilter={shouldFilter}
            defaultValue={chosen[0]}
            loop
          >
            <CommandInput
              placeholder={searchPlaceholder}
              autoFocus
              onValueChange={(next) => {
                search.current = next;
                onSearchChange?.(next);
              }}
              wrapperClassName="h-10"
              className="h-10"
            />
            <OpenOnChoice>
              <CommandList aria-multiselectable={props.multiple || undefined} aria-busy={loading || undefined}>
                {loading ? (
                  <div
                    role="status"
                    className="flex items-center justify-center gap-2 px-3 py-6 text-sm text-muted-foreground"
                  >
                    <IconLoader2 aria-hidden="true" className="size-4 animate-spin" />
                    {loadingMessage}
                  </div>
                ) : (
                  <>
                    <CommandEmpty className="py-6">{emptyMessage}</CommandEmpty>
                    {groupOptions(options).map(([group, list]) =>
                      group ? (
                        <CommandGroup key={group} heading={group}>
                          {rows(list)}
                        </CommandGroup>
                      ) : (
                        rows(list)
                      ),
                    )}
                  </>
                )}
              </CommandList>
            </OpenOnChoice>
          </Command>
          {clearable && chosen.length ? (
            <div className="shrink-0 border-t border-border p-1">
              <button
                type="button"
                className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring"
                onClick={() => {
                  commit([]);
                  setOpen(false);
                }}
              >
                <IconX aria-hidden="true" className="size-4" />
                {clearLabel}
              </button>
            </div>
          ) : null}
        </PopoverContent>
      </Popover>
      {name
        ? (props.multiple ? chosen : [chosen[0] ?? ""]).map((value) => (
            <input key={value} type="hidden" name={name} value={value} disabled={disabled} />
          ))
        : null}
    </div>
  );
}

/** Scrolls the list, and only the list, to the current choice when it opens. */
function OpenOnChoice({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const list = ref.current?.querySelector<HTMLElement>("[data-slot=command-list]");
    const item = list?.querySelector<HTMLElement>("[aria-checked=true]");
    if (!list || !item) return;
    const offset = item.getBoundingClientRect().top - list.getBoundingClientRect().top;
    list.scrollTop += offset - (list.clientHeight - item.offsetHeight) / 2;
  }, []);
  return (
    <div ref={ref} className="flex min-h-0 flex-col">
      {children}
    </div>
  );
}

export { Combobox };
