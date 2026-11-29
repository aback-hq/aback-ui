import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { SaveBar, useBeforeUnload } from "./save-bar.js";

describe("SaveBar", () => {
  it("is hidden while there is nothing to save", () => {
    render(<SaveBar dirty={false} onSave={() => {}} />);
    expect(screen.queryByRole("region", { name: "Unsaved changes" })).not.toBeInTheDocument();
  });

  it("shows Save and Discard when there are changes, and announces them", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const onDiscard = vi.fn();
    render(<SaveBar dirty onSave={onSave} onDiscard={onDiscard} />);

    expect(screen.getByRole("region", { name: "Unsaved changes" })).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("You have unsaved changes");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    await user.click(screen.getByRole("button", { name: "Discard" }));
    expect(onSave).toHaveBeenCalledOnce();
    expect(onDiscard).toHaveBeenCalledOnce();
  });

  it("shows a running save and announces when it finishes clean", () => {
    const { rerender } = render(<SaveBar dirty pending onSave={() => {}} onDiscard={() => {}} />);
    expect(screen.getByRole("button", { name: "Saving" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Discard" })).toBeDisabled();

    rerender(<SaveBar dirty={false} onSave={() => {}} onDiscard={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("Changes saved");
    expect(screen.queryByRole("region", { name: "Unsaved changes" })).not.toBeInTheDocument();

    rerender(<SaveBar dirty onSave={() => {}} onDiscard={() => {}} />);
    expect(screen.getByRole("status")).toHaveTextContent("You have unsaved changes");
  });

  it("stays visible with the error when a save fails", () => {
    render(<SaveBar dirty error="The name is already taken." onSave={() => {}} />);
    expect(screen.getByRole("alert")).toHaveTextContent("The name is already taken.");
    expect(screen.getByRole("region", { name: "Unsaved changes" })).toBeVisible();
  });

  it("asks before unload only while dirty", () => {
    const { rerender } = render(<SaveBar dirty onSave={() => {}} />);
    const dirtyEvent = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(dirtyEvent);
    expect(dirtyEvent.defaultPrevented).toBe(true);

    rerender(<SaveBar dirty={false} onSave={() => {}} />);
    const cleanEvent = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(cleanEvent);
    expect(cleanEvent.defaultPrevented).toBe(false);
  });

  it("exposes the unload guard as a hook", () => {
    function Form() {
      useBeforeUnload(true);
      return null;
    }
    const { unmount } = render(<Form />);
    const event = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    unmount();
    const after = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(false);
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = render(<SaveBar dirty onSave={() => {}} onDiscard={() => {}} />);
    await expectNoA11yViolations(container);
  });
});
