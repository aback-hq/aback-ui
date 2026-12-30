import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { expectNoA11yViolations } from "../test-utils/axe.js";
import { Field } from "./field.js";
import { PasswordInput } from "./password-input.js";

const field = () => screen.getByLabelText<HTMLInputElement>(/^Password/);

describe("PasswordInput", () => {
  it("shows and hides the password, and says which one a press does", async () => {
    const user = userEvent.setup();
    render(<PasswordInput aria-label="Password" defaultValue="hunter2" />);
    expect(field()).toHaveAttribute("type", "password");

    const toggle = screen.getByRole("button", { name: "Show password" });
    expect(toggle).toHaveAttribute("type", "button");
    expect(toggle).not.toHaveAttribute("aria-pressed");
    await user.click(toggle);
    expect(field()).toHaveAttribute("type", "text");
    expect(field()).toHaveValue("hunter2");

    await user.click(screen.getByRole("button", { name: "Hide password" }));
    expect(field()).toHaveAttribute("type", "password");
  });

  it("keeps focus and the caret in the field when the button is pressed", async () => {
    const user = userEvent.setup();
    render(<PasswordInput aria-label="Password" defaultValue="correct horse" />);
    await user.click(field());
    field().setSelectionRange(3, 7);

    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(field()).toHaveFocus();
    expect([field().selectionStart, field().selectionEnd]).toEqual([3, 7]);
  });

  it("works from the keyboard and leaves focus on the button", async () => {
    const user = userEvent.setup();
    render(<PasswordInput aria-label="Password" />);
    await user.tab();
    expect(field()).toHaveFocus();
    await user.tab();
    await user.keyboard(" ");
    expect(field()).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveFocus();
  });

  it("hides the password again when its own form is submitted", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <>
        <form onSubmit={onSubmit}>
          <PasswordInput aria-label="Password" name="password" />
        </form>
        <form aria-label="Other" onSubmit={(event) => event.preventDefault()}>
          <button type="submit">Search</button>
        </form>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Show password" }));
    expect(onSubmit).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Search" }));
    expect(field()).toHaveAttribute("type", "text");

    await user.type(field(), "secret{Enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(field()).toHaveAttribute("type", "password");
  });

  it("passes the ref, native props, and a controlled value to the input", async () => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLInputElement>();
    function Controlled() {
      const [value, setValue] = React.useState("");
      return (
        <PasswordInput
          ref={ref}
          aria-label="Password"
          name="password"
          autoComplete="new-password"
          value={value}
          onChange={(event) => setValue(event.target.value.toUpperCase())}
        />
      );
    }
    render(<Controlled />);
    await user.type(field(), "abc");
    expect(ref.current).toBe(field());
    expect(field()).toHaveValue("ABC");
    expect(field()).toHaveAttribute("name", "password");
    expect(field()).toHaveAttribute("autocomplete", "new-password");
    expect(field()).toHaveAttribute("spellcheck", "false");
  });

  it("takes its label, hint, and error from a Field", async () => {
    const { container } = render(
      <Field label="Password" description="At least 12 characters." error="That is too short." required>
        <PasswordInput />
      </Field>,
    );
    expect(field()).toBeInvalid();
    expect(field()).toBeRequired();
    expect(field()).toHaveAccessibleDescription("At least 12 characters. That is too short.");
    await expectNoA11yViolations(container);
  });

  it("disables the button with the field, and takes sizes and translated labels", () => {
    const { container } = render(
      <PasswordInput
        aria-label="Password"
        size="lg"
        disabled
        showLabel="Afficher le mot de passe"
        className="max-w-xs"
        inputClassName="font-mono"
      />,
    );
    expect(screen.getByRole("button", { name: "Afficher le mot de passe" })).toBeDisabled();
    expect(field()).toBeDisabled();
    expect(field()).toHaveClass("h-10", "font-mono");
    expect(container.firstElementChild).toHaveClass("max-w-xs");
  });
});
