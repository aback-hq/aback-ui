import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { Button } from "./button.js";
import { Combobox } from "./combobox.js";
import { Field } from "./field.js";
import { FormDialog, type FormDialogProps } from "./form-dialog.js";
import { Input } from "./input.js";

function Example({ children, ...props }: Partial<FormDialogProps>) {
  return (
    <FormDialog
      trigger={<Button>New project</Button>}
      title="Create a project"
      description="You can rename it later."
      submitLabel="Create"
      onSubmit={() => {}}
      {...props}
    >
      {children ?? (
        <Field label="Name">
          <Input name="name" required />
        </Field>
      )}
    </FormDialog>
  );
}

const open = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("button", { name: "New project" }));
  return screen.findByRole("dialog");
};
const gone = () => waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
const nameField = () => screen.getByRole("textbox", { name: "Name" });

/** A submit that waits until the test finishes it. */
function deferred() {
  let resolve!: (value: void | boolean) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<void | boolean>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe("FormDialog", () => {
  it("starts in the first field, submits the entries with Enter, and closes", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<FormDialogProps["onSubmit"]>();
    render(<Example onSubmit={onSubmit} />);

    const dialog = await open(user);
    expect(dialog).toHaveAccessibleName("Create a project");
    expect(dialog).toHaveAccessibleDescription("You can rename it later.");
    await waitFor(() => expect(nameField()).toHaveFocus());
    await user.keyboard("Atlas{Enter}");

    expect(onSubmit).toHaveBeenCalledOnce();
    const [data, event] = onSubmit.mock.calls[0]!;
    expect(data.get("name")).toBe("Atlas");
    expect(event.type).toBe("submit");
    await gone();
    expect(screen.getByRole("button", { name: "New project" })).toHaveFocus();
  });

  it("does not submit while a required field is empty or submitDisabled is set", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const { rerender } = render(<Example onSubmit={onSubmit} />);
    await open(user);
    await user.click(screen.getByRole("button", { name: "Create" }));
    expect(onSubmit).not.toHaveBeenCalled();

    rerender(<Example onSubmit={onSubmit} submitDisabled />);
    expect(screen.getByRole("button", { name: "Create" })).toBeDisabled();
    await user.type(nameField(), "Atlas{Enter}");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("cannot be dismissed while the submit runs, submits once, and keeps focus", async () => {
    const user = userEvent.setup();
    const running = deferred();
    const onSubmit = vi.fn(() => running.promise);
    render(<Example onSubmit={onSubmit} pendingLabel="Creating" />);
    await open(user);
    await user.type(nameField(), "Atlas");
    await user.click(screen.getByRole("button", { name: "Create" }));

    const submit = screen.getByRole("button", { name: "Creating" });
    expect(submit).toHaveFocus();
    expect(submit).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
    await user.click(submit);
    await user.keyboard("{Escape}");
    await user.click(document.querySelector("[data-slot=dialog-overlay]")!);
    await user.type(nameField(), "{Enter}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledOnce();

    running.resolve();
    await gone();
  });

  it("shows what a failed submit threw, keeps the entries, and can be tried again", async () => {
    const user = userEvent.setup();
    const onSubmit = vi
      .fn<FormDialogProps["onSubmit"]>()
      .mockRejectedValueOnce(new Error("That name is taken."))
      .mockRejectedValueOnce("offline")
      .mockResolvedValueOnce(undefined);
    render(<Example onSubmit={onSubmit} errorMessage="Could not create it." />);
    await open(user);
    await user.type(nameField(), "Atlas{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("That name is taken.");
    expect(nameField()).toHaveValue("Atlas");
    expect(nameField()).toHaveFocus();

    await user.keyboard("{Enter}");
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Could not create it."));
    await user.keyboard("{Enter}");
    await gone();
  });

  it("shows an error thrown before anything is awaited", async () => {
    const user = userEvent.setup();
    render(
      <Example
        onSubmit={() => {
          throw new Error("Pick a shorter name.");
        }}
      />,
    );
    await open(user);
    await user.type(nameField(), "Atlas{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("Pick a shorter name.");
  });

  it("stays open when the submit returns false, and starts empty the next time", async () => {
    const user = userEvent.setup();
    render(<Example onSubmit={() => false} />);
    await open(user);
    await user.type(nameField(), "Atlas{Enter}");
    expect(await screen.findByRole("button", { name: "Create" })).toBeEnabled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await gone();
    await open(user);
    expect(nameField()).toHaveValue("");
  });

  it("does not close a later opening when an earlier submit finishes", async () => {
    const running = deferred();
    const onOpenChange = vi.fn();
    const props = { trigger: undefined, onSubmit: () => running.promise, onOpenChange };
    const user = userEvent.setup();
    const { rerender } = render(<Example {...props} open />);
    await user.type(nameField(), "Atlas{Enter}");
    rerender(<Example {...props} open={false} />);
    await gone();
    rerender(<Example {...props} open />);
    expect(screen.getByRole("button", { name: "Cancel" })).toBeEnabled();
    await act(async () => running.resolve());
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("leaves a controlled dialog to its owner", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Example trigger={undefined} open onOpenChange={onOpenChange} />);
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("does not submit a form it was rendered in", async () => {
    const user = userEvent.setup();
    const outer = vi.fn((event: React.FormEvent) => event.preventDefault());
    const onSubmit = vi.fn();
    render(
      <form onSubmit={outer}>
        <Example onSubmit={onSubmit} />
      </form>,
    );
    await open(user);
    await user.type(nameField(), "Atlas{Enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(outer).not.toHaveBeenCalled();
  });

  describe("guardUnsaved", () => {
    const question = () => screen.queryByRole("group", { name: "Discard what you entered?" });

    it("closes at once while nothing was entered", async () => {
      const user = userEvent.setup();
      render(<Example guardUnsaved />);
      await open(user);
      await user.keyboard("{Escape}");
      await gone();
    });

    it.each([
      ["Escape", (user: ReturnType<typeof userEvent.setup>) => user.keyboard("{Escape}")],
      ["Cancel", (user) => user.click(screen.getByRole("button", { name: "Cancel" }))],
      ["the close button", (user) => user.click(screen.getByRole("button", { name: "Close" }))],
      ["a press outside", (user) => user.click(document.querySelector("[data-slot=dialog-overlay]")!)],
    ] as [string, (user: ReturnType<typeof userEvent.setup>) => Promise<void>][])(
      "asks when closed by %s after typing",
      async (_, dismiss) => {
        const user = userEvent.setup();
        render(<Example guardUnsaved />);
        await open(user);
        await user.type(nameField(), "Atlas");
        await dismiss(user);
        expect(question()).toBeInTheDocument();
        const keep = screen.getByRole("button", { name: "Keep editing" });
        await waitFor(() => expect(keep).toHaveFocus());
        await expectNoA11yViolations(document.body);

        await user.click(keep);
        expect(question()).not.toBeInTheDocument();
        expect(nameField()).toHaveFocus();
        expect(nameField()).toHaveValue("Atlas");

        await dismiss(user);
        await user.click(screen.getByRole("button", { name: "Discard" }));
        await gone();
      },
    );

    it("goes back to editing on a second Escape, or by typing on", async () => {
      const user = userEvent.setup();
      render(<Example guardUnsaved />);
      await open(user);
      await user.type(nameField(), "Atlas");
      await user.keyboard("{Escape}{Escape}");
      expect(question()).not.toBeInTheDocument();
      expect(nameField()).toHaveFocus();

      await user.keyboard("{Escape}");
      expect(question()).toBeInTheDocument();
      await user.type(nameField(), "!");
      expect(question()).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument();
    });

    it("notices a choice that fires no change event, and forgets it after a submit", async () => {
      const user = userEvent.setup();
      render(
        <Example guardUnsaved>
          <Combobox name="region" aria-label="Region" options={[{ value: "eu", label: "Europe" }]} />
        </Example>,
      );
      await open(user);
      await user.click(screen.getByRole("combobox", { name: "Region" }));
      await user.click(await screen.findByRole("option", { name: "Europe" }));
      await user.click(screen.getByRole("button", { name: "Cancel" }));
      expect(question()).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Keep editing" }));
      await user.click(screen.getByRole("button", { name: "Create" }));
      await gone();
    });
  });

  it("passes its size and translated labels on, and lets the fields scroll", async () => {
    const user = userEvent.setup();
    render(<Example size="lg" closeLabel="Fermer" cancelLabel="Annuler" className="max-w-xl" />);
    const dialog = await open(user);
    expect(dialog).toHaveAttribute("data-size", "lg");
    expect(dialog).toHaveClass("max-w-xl", "overflow-hidden");
    expect(screen.getByRole("button", { name: "Fermer" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Annuler" })).toBeInTheDocument();
    expect(nameField().closest("[data-slot=dialog-body]")).toHaveClass("overflow-y-auto");
  });

  it("has no detectable accessibility violations when open", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await open(user);
    await expectNoA11yViolations(document.body);
  });
});
