import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { Button } from "./button.js";
import { ConfirmDialog } from "./confirm-dialog.js";

function Example(props: Partial<React.ComponentProps<typeof ConfirmDialog>>) {
  return (
    <ConfirmDialog
      trigger={<Button variant="outline">Delete project</Button>}
      title="Delete northwind?"
      description="Every deployment is removed. This cannot be undone."
      confirmLabel="Delete project"
      onConfirm={() => {}}
      {...props}
    />
  );
}

describe("ConfirmDialog", () => {
  it("runs the action and closes", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<Example onConfirm={onConfirm} />);

    await user.click(screen.getByRole("button", { name: "Delete project" }));
    const dialog = screen.getByRole("alertdialog", { name: "Delete northwind?" });
    expect(dialog).toHaveAccessibleDescription("Every deployment is removed. This cannot be undone.");
    await user.click(screen.getByRole("button", { name: "Delete project" }));
    expect(onConfirm).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  });

  it("unlocks only when the confirmation text is typed, and starts in the field", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<Example confirmText="northwind" onConfirm={onConfirm} />);

    await user.click(screen.getByRole("button", { name: "Delete project" }));
    const field = screen.getByLabelText("Type northwind to confirm");
    await waitFor(() => expect(field).toHaveFocus());
    const confirm = () => screen.getByRole("button", { name: "Delete project" });
    expect(confirm()).toBeDisabled();

    await user.type(field, "northwin");
    expect(confirm()).toBeDisabled();
    await user.type(field, "d ");
    expect(confirm()).toBeEnabled();
    await user.keyboard("{Enter}");
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("keeps the dialog open and shows the error when the action throws", async () => {
    const user = userEvent.setup();
    render(
      <Example
        onConfirm={async () => {
          throw new Error("The project is still deploying.");
        }}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Delete project" }));
    await user.click(screen.getByRole("button", { name: "Delete project" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("The project is still deploying.");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("stays open when the action returns false, and resets when it opens again", async () => {
    const user = userEvent.setup();
    render(<Example confirmText="northwind" onConfirm={() => false} />);

    await user.click(screen.getByRole("button", { name: "Delete project" }));
    await user.type(screen.getByLabelText("Type northwind to confirm"), "northwind{Enter}");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Delete project" }));
    expect(screen.getByLabelText("Type northwind to confirm")).toHaveValue("");
  });

  it("cannot be dismissed while the action runs", async () => {
    const user = userEvent.setup();
    let finish: () => void = () => {};
    render(<Example onConfirm={() => new Promise<void>((resolve) => (finish = resolve))} />);

    await user.click(screen.getByRole("button", { name: "Delete project" }));
    await user.click(screen.getByRole("button", { name: "Delete project" }));
    await user.keyboard("{Escape}");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();

    finish();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
  });

  it("has no detectable accessibility violations when open", async () => {
    const user = userEvent.setup();
    render(<Example confirmText="northwind" />);
    await user.click(screen.getByRole("button", { name: "Delete project" }));
    await expectNoA11yViolations(document.body);
  });
});
