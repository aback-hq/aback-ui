import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { NavProgress } from "./nav-progress.js";

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

const state = (container: HTMLElement) =>
  container.querySelector("[data-slot=nav-progress]")!.getAttribute("data-state");

describe("NavProgress", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows nothing when the page arrives before the delay", () => {
    const { container, rerender } = render(<NavProgress active />);
    advance(149);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    rerender(<NavProgress active={false} />);
    advance(5000);
    expect(state(container)).toBe("idle");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("shows after the delay, without claiming how much is left", () => {
    render(<NavProgress active label="Loading" />);
    advance(150);
    const bar = screen.getByRole("progressbar", { name: "Loading" });
    expect(bar).not.toHaveAttribute("aria-valuenow");
  });

  it("takes its own delay", () => {
    render(<NavProgress active delay={600} />);
    advance(599);
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    advance(1);
    expect(screen.getByRole("progressbar")).toBeInTheDocument();
  });

  it("fills and fades when the page is in, then rests", () => {
    const { container, rerender } = render(<NavProgress active />);
    advance(400);
    rerender(<NavProgress active={false} />);
    expect(state(container)).toBe("done");
    expect(container.querySelector("[data-slot=nav-progress-bar]")).toHaveClass("scale-x-100", "opacity-0");
    // Assistive technology is done with it at once; only the fade is left.
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    advance(500);
    expect(state(container)).toBe("idle");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("starts again from the left when a new page follows straight away", () => {
    const { container, rerender } = render(<NavProgress active />);
    advance(400);
    rerender(<NavProgress active={false} />);
    advance(100);
    rerender(<NavProgress active />);
    expect(state(container)).toBe("idle");
    advance(150);
    expect(state(container)).toBe("running");
  });

  it("announces a slow page once, and a normal one not at all", () => {
    const { rerender } = render(<NavProgress active />);
    advance(1100);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    rerender(<NavProgress active={false} />);
    advance(1000);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();

    rerender(<NavProgress active />);
    advance(150);
    advance(1000);
    expect(screen.getByRole("status")).toHaveTextContent("Loading page");
    // Nothing more to say, however long it takes.
    expect(vi.getTimerCount()).toBe(0);
    rerender(<NavProgress active={false} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it.each([0, 200, 1500])("leaves no timer behind when it unmounts after %ims", (ms) => {
    const { unmount } = render(<NavProgress active />);
    advance(ms);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("leaves no timer behind when it unmounts while fading", () => {
    const { rerender, unmount } = render(<NavProgress active />);
    advance(200);
    rerender(<NavProgress active={false} />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stands still under reduced motion", () => {
    const { container } = render(<NavProgress active />);
    advance(150);
    expect(container.querySelector("[data-slot=nav-progress-bar]")).toHaveClass(
      "motion-reduce:scale-x-100",
      "motion-reduce:transition-none",
    );
  });

  it("passes props through and puts className last", () => {
    const { container } = render(<NavProgress active={false} id="nav" className="z-10" />);
    const root = container.querySelector("#nav")!;
    expect(root).toHaveClass("z-10");
    expect(root).not.toHaveClass("z-[100]");
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<NavProgress active />);
    advance(1200);
    vi.useRealTimers();
    await expectNoA11yViolations(container);
  });
});
