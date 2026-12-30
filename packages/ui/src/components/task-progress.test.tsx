import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { TaskProgress, type TaskProgressStatus } from "./task-progress.js";

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("TaskProgress", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("names the panel and the bar after the task, and shows the stage and percentage", () => {
    render(<TaskProgress title="Compressing holiday.mp4" stage="Encoding" value={42.9} detail="42 of 98 MB" />);
    expect(screen.getByRole("group", { name: "Compressing holiday.mp4" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Compressing holiday.mp4" })).toHaveAttribute("aria-valuenow", "42");
    expect(screen.getByText("Encoding")).toBeInTheDocument();
    expect(screen.getByText("42%")).toBeInTheDocument();
    expect(screen.getByText("42 of 98 MB")).toBeInTheDocument();
  });

  it("never says 100% before the task is done", () => {
    const { rerender } = render(<TaskProgress title="Export" value={99.9} />);
    expect(screen.getByText("99%")).toBeInTheDocument();
    rerender(<TaskProgress title="Export" value={140} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  });

  it.each([undefined, null, Number.NaN])("moves without a number while the value is %s", (value) => {
    const { container } = render(<TaskProgress title="Export" value={value} />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute("aria-valuenow");
    expect(container.querySelector("[data-slot=progress-indicator]")).toHaveClass("animate-indeterminate");
    expect(screen.queryByText(/%$/)).not.toBeInTheDocument();
  });

  it.each(["error", "cancelled"] as const)("stops the moving bar when a task of unknown length ends as %s", (status) => {
    const { container } = render(<TaskProgress title="Export" status={status} />);
    expect(container.querySelector("[data-slot=progress-indicator]")).not.toHaveClass("animate-indeterminate");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });

  it("says how the task ended in words", () => {
    const { rerender } = render(<TaskProgress title="Export" stage="Writing" status="done" value={97} />);
    expect(screen.getByText("Done")).toBeInTheDocument();
    expect(screen.queryByText("Writing")).not.toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");

    rerender(<TaskProgress title="Export" status="error" value={60} error="The disk is full." />);
    expect(screen.getByText("Failed")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("The disk is full.");
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "60");

    rerender(<TaskProgress title="Export" status="cancelled" error="The disk is full." />);
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("offers Cancel only while running and Try again only after a stop", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onRetry = vi.fn();
    const props = { title: "Export", onCancel, onRetry };
    const { rerender } = render(<TaskProgress {...props} />);
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();

    rerender(<TaskProgress {...props} status="error" />);
    expect(screen.queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();

    rerender(<TaskProgress {...props} status="done" />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("keeps focus on the panel, not on the button that replaced the one pressed", async () => {
    const user = userEvent.setup();
    function Example() {
      const [status, setStatus] = React.useState<TaskProgressStatus>("running");
      return (
        <TaskProgress
          title="Export"
          status={status}
          onCancel={() => setStatus("cancelled")}
          onRetry={() => setStatus("running")}
        />
      );
    }
    render(<Example />);
    await user.tab();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("group", { name: "Export" })).toHaveFocus());

    // A second Enter does not start the cancelled task again.
    await user.keyboard("{Enter}");
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    await user.tab();
    expect(screen.getByRole("button", { name: "Try again" })).toHaveFocus();
  });

  it("does not take focus from elsewhere on the page when it ends", async () => {
    const tree = (status: TaskProgressStatus) => (
      <>
        <input aria-label="Name" />
        <TaskProgress title="Export" status={status} onCancel={() => {}} />
      </>
    );
    const { rerender } = render(tree("running"));
    screen.getByRole("textbox").focus();
    rerender(tree("done"));
    await Promise.resolve();
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("announces a running task at most once every three seconds", () => {
    vi.useFakeTimers();
    const { rerender } = render(<TaskProgress title="Export" stage="Encoding" value={0} />);
    const status = screen.getByRole("status");
    advance(0);
    expect(status).toHaveTextContent("Export, Encoding, 0%");

    const heard = new Set<string>();
    for (let value = 1; value <= 40; value += 1) {
      rerender(<TaskProgress title="Export" stage="Encoding" value={value} />);
      advance(50);
      heard.add(status.textContent ?? "");
    }
    // Two seconds and forty updates later, nothing new.
    expect([...heard]).toEqual(["Export, Encoding, 0%"]);
    advance(1000);
    expect(status).toHaveTextContent("Export, Encoding, 40%");

    // Nothing is said again until a whole ten percent has passed.
    rerender(<TaskProgress title="Export" stage="Encoding" value={44} />);
    advance(10_000);
    expect(status).toHaveTextContent("Export, Encoding, 40%");
  });

  it("announces the end at once", () => {
    vi.useFakeTimers();
    const { rerender, unmount } = render(<TaskProgress title="Export" value={95} />);
    advance(0);
    rerender(<TaskProgress title="Export" value={95} status="error" error="No space." />);
    advance(0);
    expect(screen.getByRole("status")).toHaveTextContent("Export: Failed");

    // A retry that fails just as fast is news again.
    rerender(<TaskProgress title="Export" value={0} />);
    advance(0);
    expect(screen.getByRole("status")).toHaveTextContent("Export, 0%");
    rerender(<TaskProgress title="Export" status="error" />);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("says nothing about a task that had ended before the page opened", () => {
    vi.useFakeTimers();
    render(<TaskProgress title="Export" status="done" />);
    advance(5000);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("writes the elapsed time, in your own words if you like", () => {
    const { rerender } = render(<TaskProgress title="Export" elapsed={65_400} />);
    expect(screen.getByText("1:05 elapsed")).toBeInTheDocument();
    rerender(<TaskProgress title="Export" elapsed={3_729_000} />);
    expect(screen.getByText("1:02:09 elapsed")).toBeInTheDocument();
    rerender(<TaskProgress title="Export" elapsed={5000} formatElapsed={(ms) => `${ms / 1000} s`} />);
    expect(screen.getByText("5 s")).toBeInTheDocument();
  });

  it("forwards a ref to the panel", () => {
    const ref = React.createRef<HTMLDivElement>();
    render(<TaskProgress ref={ref} title="Export" className="p-2" />);
    expect(ref.current).toBe(screen.getByRole("group", { name: "Export" }));
    expect(ref.current).toHaveClass("p-2");
    expect(ref.current).not.toHaveClass("p-4");
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(
      <>
        <TaskProgress title="Compressing" stage="Encoding" value={40} onCancel={() => {}} elapsed={4000} />
        <TaskProgress title="Importing" />
        <TaskProgress title="Exporting" status="error" error="No space." onRetry={() => {}} />
      </>,
    );
    await expectNoA11yViolations(container);
  });
});
