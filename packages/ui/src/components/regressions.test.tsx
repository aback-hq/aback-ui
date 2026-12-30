import * as React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogTitle } from "./alert-dialog.js";
import { Alert } from "./alert.js";
import { AvatarFallback, Avatar, getInitials } from "./avatar.js";
import { BarList } from "./bar-list.js";
import { Breadcrumbs } from "./breadcrumbs.js";
import { Button } from "./button.js";
import { Checkbox } from "./checkbox.js";
import { Combobox } from "./combobox.js";
import { commandFilter } from "./command.js";
import { ConfirmDialog } from "./confirm-dialog.js";
import { Countdown } from "./countdown.js";
import { DatePicker, DateRangePicker } from "./date-picker.js";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogTitle } from "./dialog.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu.js";
import { Dropzone } from "./dropzone.js";
import { Field } from "./field.js";
import { Input } from "./input.js";
import { InputGroup, InputGroupInput } from "./input-group.js";
import { PageHeader } from "./page-header.js";
import { PasswordInput } from "./password-input.js";
import { Progress } from "./progress.js";
import { RadioGroup, RadioGroupItem } from "./radio-group.js";
import { Rating } from "./rating.js";
import { LocalTime, RelativeTime } from "./relative-time.js";
import { SaveBar } from "./save-bar.js";
import { SearchTrigger } from "./search-trigger.js";
import { Select } from "./select.js";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "./sheet.js";
import { Slider } from "./slider.js";
import { Spinner } from "./spinner.js";
import { TabNav, TabNavLink } from "./tab-nav.js";
import { Table, TableBody } from "./table.js";
import { Textarea } from "./textarea.js";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group.js";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip.js";

afterEach(() => {
  vi.useRealTimers();
});

const OCTOBER = new Date(2026, 9, 1);

describe("overlays opened from state", () => {
  function Opener({ children }: { children: (props: { open: boolean; onOpenChange: (open: boolean) => void }) => React.ReactNode }) {
    const [open, setOpen] = React.useState(false);
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Open
        </button>
        {children({ open, onOpenChange: setOpen })}
      </>
    );
  }

  it.each([
    [
      "Dialog",
      (props: { open: boolean; onOpenChange: (open: boolean) => void }) => (
        <Dialog {...props}>
          <DialogContent>
            <DialogTitle>Rename</DialogTitle>
            <DialogDescription>Pick a new name.</DialogDescription>
            {/* autoFocus takes focus before any effect can see where it came from. */}
            <input aria-label="Name" autoFocus />
          </DialogContent>
        </Dialog>
      ),
    ],
    [
      "Sheet",
      (props: { open: boolean; onOpenChange: (open: boolean) => void }) => (
        <Sheet {...props}>
          <SheetContent>
            <SheetTitle>Filters</SheetTitle>
            <SheetDescription>Narrow the list.</SheetDescription>
          </SheetContent>
        </Sheet>
      ),
    ],
    [
      "AlertDialog",
      (props: { open: boolean; onOpenChange: (open: boolean) => void }) => (
        <AlertDialog {...props}>
          <AlertDialogContent>
            <AlertDialogTitle>Delete?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
            <AlertDialogAction>Delete</AlertDialogAction>
          </AlertDialogContent>
        </AlertDialog>
      ),
    ],
  ])("%s gives focus back to what opened it", async (name, overlay) => {
    const user = userEvent.setup();
    render(<Opener>{overlay}</Opener>);
    const opener = screen.getByRole("button", { name: "Open" });
    await user.click(opener);
    await screen.findByRole(name === "AlertDialog" ? "alertdialog" : "dialog");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("goes back to a menu's button when a menu item opened it", async () => {
    const user = userEvent.setup();
    function Example() {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <DropdownMenu>
            <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onSelect={() => setOpen(true)}>Rename</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent>
              <DialogTitle>Rename</DialogTitle>
              <DialogDescription>Pick a new name.</DialogDescription>
            </DialogContent>
          </Dialog>
        </>
      );
    }
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Actions" }));
    await user.click(await screen.findByRole("menuitem", { name: "Rename" }));
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("button", { name: "Actions" })).toHaveFocus());
  });

  it("leaves focus to onCloseAutoFocus when it prevents the default", async () => {
    const user = userEvent.setup();
    render(
      <>
        <input aria-label="Elsewhere" />
        <Opener>
          {(props) => (
            <Dialog {...props}>
              <DialogContent
                onCloseAutoFocus={(event) => {
                  event.preventDefault();
                  screen.getByRole("textbox", { name: "Elsewhere" }).focus();
                }}
              >
                <DialogTitle>Rename</DialogTitle>
                <DialogDescription>Pick a new name.</DialogDescription>
              </DialogContent>
            </Dialog>
          )}
        </Opener>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Elsewhere" })).toHaveFocus());
  });
});

describe("a form inside an overlay", () => {
  it("does not submit the form the overlay was rendered in", async () => {
    const user = userEvent.setup();
    const outer = vi.fn((event: React.FormEvent) => event.preventDefault());
    const inner = vi.fn((event: React.FormEvent) => event.preventDefault());
    const onConfirm = vi.fn();
    const { unmount } = render(
      <form onSubmit={outer}>
        <Dialog defaultOpen>
          <DialogContent>
            <DialogTitle>Invite</DialogTitle>
            <DialogDescription>Send an invite.</DialogDescription>
            <form onSubmit={inner}>
              <button type="submit">Send</button>
            </form>
          </DialogContent>
        </Dialog>
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
    unmount();

    render(
      <form onSubmit={outer}>
        <ConfirmDialog defaultOpen title="Delete?" confirmLabel="Delete" onConfirm={onConfirm} />
      </form>,
    );
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
  });

  it("matches a confirm text that has a stray space", async () => {
    const user = userEvent.setup();
    render(<ConfirmDialog defaultOpen title="Delete?" confirmText="northwind " confirmLabel="Delete" onConfirm={() => {}} />);
    await user.type(screen.getByRole("textbox"), "northwind");
    expect(screen.getByRole("button", { name: "Delete" })).toBeEnabled();
  });
});

describe("dialog layout", () => {
  it("takes a size, a translated close button, and a scrolling body", () => {
    render(
      <Dialog defaultOpen>
        <DialogContent size="xl" closeLabel="Fermer">
          <DialogTitle>Terms</DialogTitle>
          <DialogDescription>Read them.</DialogDescription>
          <DialogBody>Long text</DialogBody>
        </DialogContent>
      </Dialog>,
    );
    expect(screen.getByRole("dialog")).toHaveClass("max-w-4xl");
    expect(screen.getByRole("button", { name: "Fermer" })).toBeInTheDocument();
    expect(screen.getByText("Long text")).toHaveClass("overflow-y-auto");
  });
});

describe("Button", () => {
  it("does not run a child's own click while loading", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    render(
      <Button asChild loading>
        <a href="#x" onClick={onClick}>
          Open
        </a>
      </Button>,
    );
    await user.click(screen.getByRole("link"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("disables a link", () => {
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault());
    render(
      <Button asChild disabled>
        <a href="#x" onClick={onClick}>
          Open
        </a>
      </Button>,
    );
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("aria-disabled", "true");
    expect(link).not.toHaveAttribute("disabled");
    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("selection controls", () => {
  it("passes a toggle group's size and variant to its items", () => {
    render(
      <ToggleGroup type="single" size="sm" variant="outline" aria-label="View">
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b" size="lg">
          B
        </ToggleGroupItem>
      </ToggleGroup>,
    );
    expect(screen.getByRole("radio", { name: "A" })).toHaveClass("h-8", "border-input");
    expect(screen.getByRole("radio", { name: "B" })).toHaveClass("h-10");
  });

  it("draws a dash, not a tick, for an indeterminate checkbox", () => {
    render(<Checkbox aria-label="All" checked="indeterminate" />);
    const box = screen.getByRole("checkbox", { name: "All" });
    expect(box).toHaveAttribute("aria-checked", "mixed");
    expect(box.querySelector("[data-slot=checkbox-indicator]")).toHaveAttribute("data-state", "indeterminate");
    expect(box.querySelectorAll("svg")).toHaveLength(2);
  });

  it("names both ends of a range slider", () => {
    render(<Slider aria-label="Price" defaultValue={[10, 40]} />);
    expect(screen.getAllByRole("slider")).toHaveLength(2);
    expect(screen.getByRole("slider", { name: "Price, minimum" })).toHaveAttribute("aria-valuenow", "10");
    expect(screen.getByRole("slider", { name: "Price, maximum" })).toHaveAttribute("aria-valuenow", "40");
  });

  it("puts an aria-label on the slider's thumb", () => {
    render(<Slider aria-label="Volume" defaultValue={[10]} />);
    expect(screen.getByRole("slider", { name: "Volume" })).toBeInTheDocument();
  });

  it("clears a rating at once and follows a form reset", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <form>
        <Rating aria-label="Score" name="score" defaultValue={2} clearable />
        <button type="reset">Reset</button>
      </form>,
    );
    const filled = () => container.querySelectorAll("[data-state=on]").length;
    await user.click(screen.getByRole("radio", { name: "5 stars" }));
    expect(filled()).toBe(5);
    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(filled()).toBe(2);
    await user.click(screen.getByRole("radio", { name: "2 stars" }));
    expect(filled()).toBe(0);
  });
});

describe("Field", () => {
  it("names controls that a label element cannot", async () => {
    const { container } = render(
      <>
        <Field label="Plan">
          <RadioGroup defaultValue="free">
            <RadioGroupItem value="free" aria-label="Free" />
          </RadioGroup>
        </Field>
        <Field label="Volume">
          <Slider defaultValue={[10]} />
        </Field>
        <Field label="Logo">
          <Dropzone onFilesAccepted={() => {}} label="Drop an image" />
        </Field>
        <Field label="Country">
          <Combobox options={[{ value: "in", label: "India" }]} value="in" />
        </Field>
        <Field label="Email">
          <Input type="email" />
        </Field>
      </>,
    );
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Volume" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Logo Drop an image/)).toHaveAttribute("type", "file");
    expect(screen.getByRole("combobox", { name: "Country" })).toHaveTextContent("India");
    expect(screen.getByRole("textbox", { name: "Email" })).toBeInTheDocument();
    await expectNoA11yViolations(container);
  });

  it("can put the control at the end of the row", () => {
    const { container } = render(
      <Field label="Weekly digest" orientation="horizontal" controlPosition="end">
        <input type="checkbox" />
      </Field>,
    );
    expect(container.querySelector("[data-slot=field-control]")).toHaveClass("order-last");
  });
});

describe("dates", () => {
  it("says the chosen date as well as the label", () => {
    render(
      <>
        <label htmlFor="start">Start date</label>
        <DatePicker id="start" value={new Date(2026, 9, 24)} locale="en-US" />
      </>,
    );
    const field = screen.getByRole("button", { name: "Start date" });
    expect(field).toHaveAccessibleDescription("Oct 24, 2026");
  });

  it("keeps the date when it cannot be cleared", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DatePicker aria-label="Start" value={new Date(2026, 9, 24)} onChange={onChange} clearable={false} locale="en-US" />);
    await user.click(screen.getByRole("button", { name: "Start" }));
    await user.click(await screen.findByRole("button", { name: /October 24, 2026/ }));
    expect(onChange).not.toHaveBeenCalledWith(undefined);
  });

  it("starts a new range after a finished one", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Example() {
      const [range, setRange] = React.useState<React.ComponentProps<typeof DateRangePicker>["value"]>({
        from: new Date(2026, 9, 5),
        to: new Date(2026, 9, 10),
      });
      return (
        <DateRangePicker
          aria-label="Period"
          value={range}
          onChange={(next) => {
            setRange(next);
            onChange(next);
          }}
          defaultMonth={OCTOBER}
          locale="en-US"
        />
      );
    }
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Period" }));
    await user.click(await screen.findByRole("button", { name: /October 20, 2026/ }));
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ from: new Date(2026, 9, 20) });
    expect(onChange.mock.lastCall?.[0].to).toBeUndefined();
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /October 22, 2026/ }));
    expect(onChange.mock.lastCall?.[0]).toMatchObject({ from: new Date(2026, 9, 20), to: new Date(2026, 9, 22) });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("starts a countdown on its real length and finishes on time", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-15T10:00:00.400Z"));
    const onComplete = vi.fn();
    render(<Countdown endsAt={Date.now() + 5 * 60_000} onComplete={onComplete} />);
    expect(screen.getByRole("timer")).toHaveTextContent("5:00");
    act(() => {
      vi.advanceTimersByTime(5 * 60_000);
    });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("hydrates without a mismatch and then shows local time", async () => {
    const date = "2026-11-15T10:00:00Z";
    const tree = (
      <>
        <RelativeTime date={date} />
        <LocalTime date={date} locale="en-US" />
        <DatePicker value={new Date(2026, 9, 24)} />
      </>
    );
    const host = document.createElement("div");
    host.innerHTML = renderToString(tree);
    expect(host.textContent).toContain("Nov 15, 2026, 10:00 AM UTC");
    document.body.append(host);
    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(host, tree, { onRecoverableError }));
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(host.querySelector("[data-slot=local-time]")).toHaveAttribute("title");
    act(() => root.unmount());
    host.remove();
  });
});

describe("Combobox with a server search", () => {
  it("keeps the label of a choice that left the options, and resets the search on close", async () => {
    const user = userEvent.setup();
    const onSearchChange = vi.fn();
    const onOpenChange = vi.fn();
    const all = [
      { value: "u1", label: "Amara Reyes" },
      { value: "u2", label: "Bao Kim" },
    ];
    function Example() {
      const [search, setSearch] = React.useState("");
      return (
        <Combobox
          aria-label="Owner"
          shouldFilter={false}
          options={all.filter((option) => option.label.toLowerCase().includes(search))}
          onOpenChange={onOpenChange}
          onSearchChange={(next) => {
            setSearch(next);
            onSearchChange(next);
          }}
        />
      );
    }
    render(<Example />);
    const field = screen.getByRole("combobox", { name: "Owner" });
    await user.click(field);
    await user.click(await screen.findByRole("option", { name: "Amara Reyes" }));
    await user.click(field);
    await user.type(screen.getByPlaceholderText("Search"), "bao");
    expect(field).toHaveTextContent("Amara Reyes");

    await user.keyboard("{Escape}");
    expect(onSearchChange).toHaveBeenLastCalledWith("");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await user.click(field);
    expect(await screen.findAllByRole("option")).toHaveLength(2);
  });
});

describe("refs and names that used to get lost", () => {
  it("passes a ref to the element and keeps the component's own", async () => {
    const user = userEvent.setup();
    const rating = React.createRef<HTMLDivElement>();
    const nav = React.createRef<HTMLElement>();
    const box = React.createRef<HTMLDivElement>();
    render(
      <form>
        <Rating ref={rating} aria-label="Score" defaultValue={2} name="score" />
        <button type="reset">Reset</button>
        <TabNav ref={nav} aria-label="Settings">
          <TabNavLink href="/a">A</TabNavLink>
        </TabNav>
        <Table containerProps={{ ref: box, role: "group", "aria-label": "Plans" }}>
          <TableBody />
        </Table>
      </form>,
    );
    expect(rating.current).toHaveAttribute("role", "radiogroup");
    expect(nav.current?.tagName).toBe("NAV");
    expect(screen.getByRole("group", { name: "Plans" })).toBe(box.current);
    await user.click(screen.getByRole("radio", { name: "5 stars" }));
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(rating.current!.querySelectorAll("[data-state=on]")).toHaveLength(2));
  });

  it("names both thumbs of a range slider after its Field", () => {
    render(
      <Field label="Price">
        <Slider defaultValue={[10, 40]} />
      </Field>,
    );
    expect(screen.getByRole("slider", { name: "Price minimum" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Price maximum" })).toBeInTheDocument();
  });

  it("leaves focus on the field that was clicked beside a non-modal dialog", async () => {
    const user = userEvent.setup();
    function Example() {
      const [open, setOpen] = React.useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <input aria-label="Beside" />
          <Dialog open={open} onOpenChange={setOpen} modal={false}>
            <DialogContent>
              <DialogTitle>Find</DialogTitle>
              <DialogDescription>Search this page.</DialogDescription>
            </DialogContent>
          </Dialog>
        </>
      );
    }
    render(<Example />);
    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.click(screen.getByRole("textbox", { name: "Beside" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(screen.getByRole("textbox", { name: "Beside" })).toHaveFocus();
  });

  it("keeps a one-day range that cannot be cleared", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const day = new Date(2026, 9, 5);
    render(
      <DateRangePicker aria-label="Period" value={{ from: day, to: day }} onChange={onChange} clearable={false} locale="en-US" />,
    );
    await user.click(screen.getByRole("button", { name: "Period" }));
    await user.click(await screen.findByRole("button", { name: /October 5, 2026/ }));
    expect(onChange).not.toHaveBeenCalledWith(undefined);
  });
});

describe("smaller fixes", () => {
  it("shows a moving bar, not an empty track, while progress is unknown", () => {
    const { container } = render(<Progress label="Uploading" />);
    const bar = container.querySelector<HTMLElement>("[data-slot=progress-indicator]")!;
    expect(bar).toHaveClass("animate-indeterminate");
    expect(bar.style.transform).toBe("");
  });

  it("keeps the search shortcut when a ref is passed, and skips a trigger behind a modal", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const ref = React.createRef<HTMLButtonElement>();
    const { rerender } = render(<SearchTrigger ref={ref} onClick={onClick} />);
    await user.keyboard("{Control>}k{/Control}");
    expect(ref.current?.tagName).toBe("BUTTON");
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <div aria-hidden="true">
        <SearchTrigger ref={ref} onClick={onClick} />
      </div>,
    );
    await user.keyboard("{Control>}k{/Control}");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("announces a save when the form is clean a render later", () => {
    const { rerender } = render(<SaveBar dirty pending onSave={() => {}} />);
    rerender(<SaveBar dirty pending={false} onSave={() => {}} />);
    rerender(<SaveBar dirty={false} pending={false} onSave={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("Changes saved");
  });

  it("submits a named dropzone's files with the form", async () => {
    const user = userEvent.setup();
    const file = new File(["x"], "logo.png", { type: "image/png" });
    render(<Dropzone label="Logo" onFilesAccepted={() => {}} inputProps={{ name: "logo" }} />);
    const input = screen.getByLabelText("Logo") as HTMLInputElement;
    await user.upload(input, file);
    expect(input.files?.[0]?.name).toBe("logo.png");
  });

  it("takes a pasted file, but not from a text field", () => {
    const onFilesAccepted = vi.fn();
    render(
      <>
        <Dropzone label="Screenshot" paste onFilesAccepted={onFilesAccepted} />
        <textarea aria-label="Notes" />
      </>,
    );
    const clipboardData = { files: [new File(["x"], "shot.png", { type: "image/png" })] };
    fireEvent.paste(screen.getByLabelText("Notes"), { clipboardData });
    expect(onFilesAccepted).not.toHaveBeenCalled();
    fireEvent.paste(document.body, { clipboardData });
    expect(onFilesAccepted).toHaveBeenCalledTimes(1);
  });

  it("ranks names the way people search them", () => {
    const rank = (search: string, name: string, ...others: string[]) => commandFilter("id", search, [name, ...others]);
    expect(rank("delhi", "Himachal Pradesh")).toBe(0);
    expect(rank("munchen", "München")).toBe(1);
    expect(rank("new", "New Delhi")).toBeGreaterThan(rank("delhi", "New Delhi"));
    expect(rank("delhi", "New Delhi")).toBeGreaterThan(rank("elhi", "New Delhi"));
    expect(rank("capital", "New Delhi", "capital city")).toBeGreaterThan(0);
    expect(rank("id", "New Delhi")).toBe(0);
  });

  it("uses the app's delay for tooltips under one provider", async () => {
    const user = userEvent.setup();
    render(
      <TooltipProvider delayDuration={0}>
        <Tooltip>
          <TooltipTrigger>Save</TooltipTrigger>
          <TooltipContent>Saves the page</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    await user.hover(screen.getByRole("button", { name: "Save" }));
    // With the tooltip's own 200ms it would still be closed here.
    await waitFor(() => expect(screen.getByRole("tooltip")).toBeInTheDocument(), { timeout: 100 });
  });

  it("moves between pages through the app's link component", () => {
    const RouterLink = (props: React.ComponentProps<"a">) => <a data-router="" {...props} />;
    render(
      <>
        <Breadcrumbs linkComponent={RouterLink} items={[{ label: "Docs", href: "/docs" }, { label: "Button" }]} />
        <BarList linkComponent={RouterLink} items={[{ label: "Home", value: 2, href: "/" }]} />
      </>,
    );
    for (const link of screen.getAllByRole("link")) expect(link).toHaveAttribute("data-router");
  });

  it("allows two breadcrumbs to the same page", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(<Breadcrumbs items={[{ label: "Docs", href: "/docs" }, { label: "Guides", href: "/docs" }, { label: "Now" }]} />);
    expect(error).not.toHaveBeenCalled();
  });

  it("takes sizes and a width without a wrapper", () => {
    const { container } = render(
      <>
        <Input aria-label="Small" size="sm" />
        <Input aria-label="Native" size={8} />
        <Select aria-label="Sort" size="sm" containerClassName="w-40" />
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Small" })).toHaveClass("h-8");
    expect(screen.getByRole("textbox", { name: "Small" })).not.toHaveAttribute("size");
    expect(screen.getByRole("textbox", { name: "Native" })).toHaveAttribute("size", "8");
    expect(container.querySelector("[data-slot=select]")).toHaveClass("w-40");
  });

  it("writes initials from a name or an email", () => {
    expect(getInitials("Aditi Rao")).toBe("AR");
    expect(getInitials("Mary Jane Watson")).toBe("MW");
    expect(getInitials("Prince")).toBe("P");
    expect(getInitials("élodie.durand@example.com")).toBe("ÉD");
    expect(getInitials("  ")).toBe("");
    render(
      <Avatar>
        <AvatarFallback name="Aditi Rao" />
      </Avatar>,
    );
    expect(screen.getByText("AR")).toBeInTheDocument();
  });

  it("can hide a spinner whose text is already there", () => {
    const { container } = render(<Spinner decorative />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });

  it("shows an alert's own icon and puts page actions beside the title", () => {
    const { container } = render(
      <>
        <Alert variant="warning" icon>
          Low disk space
        </Alert>
        <PageHeader title="Members" actions={<button type="button">Invite</button>} actionsPlacement="end" size="sm" />
      </>,
    );
    expect(within(container.querySelector<HTMLElement>("[data-slot=alert]")!).getByText(/Low disk/).querySelector("svg")).not.toBeNull();
    expect(screen.getByRole("heading", { name: "Members" })).toHaveClass("text-2xl");
    expect(container.querySelector("[data-slot=page-header]")).toHaveClass("sm:flex-row");
  });

  it("draws no ring around a form field, because a click focuses it too", () => {
    const { container } = render(
      <>
        <Input aria-label="Email" />
        <Textarea aria-label="Message" />
        <InputGroup>
          <InputGroupInput aria-label="Amount" />
        </InputGroup>
        <PasswordInput aria-label="Password" />
        <Select aria-label="Plan">
          <option>Free</option>
        </Select>
        <Combobox aria-label="Country" options={[{ value: "in", label: "India" }]} />
      </>,
    );
    const fields = [...container.querySelectorAll("input:not([type=hidden]), textarea, select, [role=combobox], [data-slot=input-group]")];
    expect(fields).toHaveLength(7);
    for (const field of fields) expect(field.className).not.toMatch(/ring-(2|focus-ring|offset)/);
    expect(screen.getByLabelText("Email")).toHaveClass("focus-visible:border-focus-ring");
    expect(screen.getByLabelText("Message")).toHaveClass("focus-visible:border-focus-ring");
  });
});
