import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { FilterChip, FilterChips } from "./filter-chips.js";

const chips = (
  <>
    <FilterChip value="forms" count={18}>
      Forms
    </FilterChip>
    <FilterChip value="overlays" count={0} icon={<svg data-testid="icon" />}>
      Overlays
    </FilterChip>
    <FilterChip value="layout">Layout</FilterChip>
  </>
);

describe("FilterChips", () => {
  it("allows one choice in single mode, and clears it on a second press", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FilterChips type="single" label="Category" onValueChange={onValueChange}>
        {chips}
      </FilterChips>,
    );
    expect(screen.getByRole("radiogroup", { name: "Category" })).toBeInTheDocument();
    const forms = screen.getByRole("radio", { name: "Forms, 18" });
    const layout = screen.getByRole("radio", { name: "Layout" });

    await user.click(forms);
    expect(forms).toBeChecked();
    expect(forms).toHaveAttribute("data-state", "on");
    await user.click(layout);
    expect(forms).not.toBeChecked();
    expect(layout).toBeChecked();
    await user.click(layout);
    expect(layout).not.toBeChecked();
    expect(onValueChange.mock.calls).toEqual([["forms"], ["layout"], [""]]);
  });

  it("allows any number of choices in multiple mode", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FilterChips type="multiple" label="Category" defaultValue={["forms"]} onValueChange={onValueChange}>
        {chips}
      </FilterChips>,
    );
    const forms = screen.getByRole("button", { name: "Forms, 18" });
    expect(forms).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Layout" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["forms", "layout"]);
    await user.click(forms);
    expect(onValueChange).toHaveBeenLastCalledWith(["layout"]);
  });

  it("leaves a controlled value to its owner", async () => {
    const user = userEvent.setup();
    function Statuses() {
      const [status, setStatus] = React.useState("all");
      // Clearing falls back to "All", so one chip is always on.
      return (
        <FilterChips type="single" label="Status" value={status} onValueChange={(next) => setStatus(next || "all")}>
          <FilterChip value="all">All</FilterChip>
          <FilterChip value="live">Live</FilterChip>
        </FilterChips>
      );
    }
    render(<Statuses />);
    await user.click(screen.getByRole("radio", { name: "Live" }));
    expect(screen.getByRole("radio", { name: "Live" })).toBeChecked();
    await user.click(screen.getByRole("radio", { name: "Live" }));
    expect(screen.getByRole("radio", { name: "All" })).toBeChecked();
  });

  it("is one Tab stop, and the arrow keys move without choosing", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <>
        <FilterChips type="multiple" label="Category" onValueChange={onValueChange}>
          {chips}
        </FilterChips>
        <button type="button">After</button>
      </>,
    );
    await user.tab();
    expect(screen.getByRole("button", { name: "Forms, 18" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    await waitFor(() => expect(screen.getByRole("button", { name: "Layout" })).toHaveFocus());
    expect(onValueChange).not.toHaveBeenCalled();
    await user.keyboard(" ");
    expect(onValueChange).toHaveBeenCalledWith(["layout"]);
    await user.tab();
    expect(screen.getByRole("button", { name: "After" })).toHaveFocus();
  });

  it("shows a count of zero, and keeps icons and ticks out of the name", () => {
    render(
      <FilterChips type="multiple" label="Category" defaultValue={["overlays"]}>
        {chips}
      </FilterChips>,
    );
    const overlays = screen.getByRole("button", { name: "Overlays, 0" });
    expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(overlays.querySelector("[data-slot=filter-chip-check]")).toHaveClass("group-data-[state=on]/filter-chip:flex");
  });

  it("skips a disabled chip", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <FilterChips type="single" label="Category" onValueChange={onValueChange}>
        <FilterChip value="a">A</FilterChip>
        <FilterChip value="b" disabled>
          B
        </FilterChip>
        <FilterChip value="c">C</FilterChip>
      </FilterChips>,
    );
    await user.tab();
    await user.keyboard("{ArrowRight}");
    await waitFor(() => expect(screen.getByRole("radio", { name: "C" })).toHaveFocus());
    await user.click(screen.getByRole("radio", { name: "B" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it("wraps by default, and scrolls to the first choice in one row on request", () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return { left: this.dataset.state === "on" ? 400 : 0 } as DOMRect;
    });
    const ref = React.createRef<HTMLDivElement>();
    render(
      <FilterChips ref={ref} type="single" label="Category" defaultValue="layout" scroll>
        {chips}
      </FilterChips>,
    );
    expect(ref.current).toHaveClass("flex-wrap", "max-sm:flex-nowrap", "max-sm:overflow-x-auto");
    // 400 to the chip, less half of the room left beside it.
    expect(ref.current?.scrollLeft).toBe(350);
  });

  it.each(["single", "multiple"] as const)("has no detectable accessibility violations when %s", async (type) => {
    const { container } = render(
      <>
        <h2 id="filter-heading">Category</h2>
        <FilterChips type={type} aria-labelledby="filter-heading">
          {chips}
        </FilterChips>
      </>,
    );
    expect(container.querySelector("[data-slot=filter-chips]")).toHaveAccessibleName("Category");
    await expectNoA11yViolations(container);
  });
});
