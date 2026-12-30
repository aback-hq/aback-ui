import * as React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { Combobox, type ComboboxOption } from "./combobox.js";

const OPTIONS: ComboboxOption[] = [
  { value: "next", label: "Next.js", description: "React framework" },
  { value: "remix", label: "Remix", description: "Web framework" },
  { value: "sveltekit", label: "SvelteKit", description: "Svelte framework" },
  { value: "astro", label: "Astro", description: "Content sites" },
];

function trigger() {
  return document.querySelector<HTMLElement>("[data-slot=combobox-trigger]")!;
}

function search() {
  return within(screen.getByRole("dialog")).getByRole("combobox");
}

describe("Combobox", () => {
  it("selects an option and shows its label", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    function Example() {
      const [value, setValue] = React.useState<string | undefined>();
      return (
        <Combobox
          aria-label="Framework"
          options={OPTIONS}
          value={value}
          onValueChange={(next) => {
            setValue(next);
            onValueChange(next);
          }}
        />
      );
    }

    render(<Example />);
    expect(trigger()).toHaveTextContent("Select an option");

    await user.click(trigger());
    await user.click(await screen.findByRole("option", { name: /SvelteKit/ }));

    expect(onValueChange).toHaveBeenCalledWith("sveltekit");
    expect(trigger()).toHaveTextContent("SvelteKit");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("is a combobox named by its label, with the choice as its value", () => {
    render(
      <>
        <label htmlFor="framework">Framework</label>
        <Combobox id="framework" options={OPTIONS} value="astro" />
      </>,
    );
    // A plain button would be named "Framework" and never say "Astro".
    const field = screen.getByRole("combobox", { name: "Framework" });
    expect(field).toHaveTextContent("Astro");
  });

  it("marks the choice, and opens on it", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(<Combobox aria-label="Framework" options={OPTIONS} value="sveltekit" onValueChange={onValueChange} />);
    await user.click(trigger());

    expect(await screen.findByRole("option", { name: /SvelteKit/ })).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("option", { name: /Remix/ })).toHaveAttribute("aria-checked", "false");
    // The highlight starts on the choice, so one arrow moves to the next option.
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("astro");
  });

  it("points aria-controls at the open panel", async () => {
    const user = userEvent.setup();
    render(<Combobox aria-label="Framework" options={OPTIONS} />);
    await user.click(trigger());
    expect(document.getElementById(trigger().getAttribute("aria-controls")!)).toBe(screen.getByRole("dialog"));
  });

  it("keeps its own value when it is not controlled", async () => {
    const user = userEvent.setup();
    render(<Combobox aria-label="Framework" options={OPTIONS} defaultValue="next" />);
    expect(trigger()).toHaveTextContent("Next.js");
    await user.click(trigger());
    await user.click(await screen.findByRole("option", { name: /Astro/ }));
    expect(trigger()).toHaveTextContent("Astro");
  });

  it("takes several choices, stays open, and submits each one", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { container } = render(
      <form>
        <Combobox multiple aria-label="Frameworks" name="framework" options={OPTIONS} defaultValue={["next"]} onValueChange={onValueChange} />
      </form>,
    );
    await user.click(trigger());
    await user.click(await screen.findByRole("option", { name: /Astro/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["next", "astro"]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(trigger()).toHaveTextContent("Next.js, Astro");
    expect(new FormData(container.querySelector("form")!).getAll("framework")).toEqual(["next", "astro"]);

    await user.click(screen.getByRole("option", { name: /Next.js/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["astro"]);
  });

  it("clears, groups, and shows a loading state", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const grouped = OPTIONS.map((option, index) => ({ ...option, group: index < 2 ? "React" : "Other" }));
    const { rerender } = render(
      <Combobox aria-label="Framework" options={grouped} defaultValue="next" clearable onValueChange={onValueChange} />,
    );
    await user.click(trigger());
    expect(await screen.findByRole("group", { name: "React" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Other" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(trigger()).toHaveTextContent("Select an option");

    rerender(<Combobox aria-label="Framework" options={[]} loading />);
    await user.click(trigger());
    expect(await screen.findByText("Loading options")).toBeInTheDocument();
  });

  it("filters by label and keywords", async () => {
    const user = userEvent.setup();
    render(
      <Combobox
        aria-label="Framework"
        options={[...OPTIONS, { value: "qwik", label: "Qwik", keywords: ["resumable"] }]}
      />,
    );

    await user.click(trigger());
    await user.type(search(), "resumable");

    expect(await screen.findByRole("option", { name: /Qwik/ })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: /Astro/ })).not.toBeInTheDocument();
  });

  it("shows an empty state when nothing matches", async () => {
    const user = userEvent.setup();
    render(
      <Combobox aria-label="Framework" options={OPTIONS} emptyMessage="Nothing here." />,
    );

    await user.click(trigger());
    await user.type(search(), "zzz");
    expect(await screen.findByText("Nothing here.")).toBeInTheDocument();
  });

  it("moves through options with the arrow keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Combobox aria-label="Framework" options={OPTIONS} onValueChange={onValueChange} />,
    );

    await user.click(trigger());
    // The first option is active as soon as the list opens, so one arrow moves
    // to the second option and Enter commits it.
    await user.keyboard("{ArrowDown}{Enter}");

    expect(onValueChange).toHaveBeenCalledWith("remix");
  });

  it("closes with Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(<Combobox aria-label="Framework" options={OPTIONS} />);

    await user.click(trigger());
    await screen.findByRole("dialog", { name: "Framework" });
    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(trigger()).toHaveFocus();
  });

  it("has no detectable accessibility violations while open", async () => {
    const user = userEvent.setup();
    render(<Combobox aria-label="Framework" options={OPTIONS} />);
    await user.click(trigger());
    const dialog = await screen.findByRole("dialog", { name: "Framework" });
    await expectNoA11yViolations(dialog);
  });
});
