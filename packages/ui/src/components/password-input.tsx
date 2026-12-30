"use client";

import * as React from "react";
import { IconEye, IconEyeOff } from "@tabler/icons-react";

import { cn } from "../lib/utils";
import { Input, type InputProps } from "./input";

// Each square is as wide as the field is tall, and the text stops short of it.
const toggleSizes = { sm: "w-8", default: "w-9", lg: "w-10" } as const;
const inputPadding = { sm: "pr-9", default: "pr-10", lg: "pr-11" } as const;

export interface PasswordInputProps extends Omit<InputProps, "type"> {
  /** Accessible name of the button while the password is hidden. */
  showLabel?: string;
  /** Accessible name of the button while the password is showing. */
  hideLabel?: string;
  /** Styles the field itself. `className` goes on the wrapper, so widths and margins keep the button in place. */
  inputClassName?: string;
}

/**
 * An Input for passwords, with a button inside the field that shows what was
 * typed. The ref and every other prop reach the input, so it works inside a
 * Field like any other control. Showing the password keeps the caret where it
 * was, and submitting the form hides it again.
 *
 * Set `autoComplete` to `current-password` or `new-password`, so password
 * managers fill in the right one.
 */
const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  function PasswordInput(
    {
      showLabel = "Show password",
      hideLabel = "Hide password",
      size = "default",
      disabled,
      className,
      inputClassName,
      ...props
    },
    ref,
  ) {
    const input = React.useRef<HTMLInputElement>(null);
    const caret = React.useRef<[number | null, number | null] | null>(null);
    const [shown, setShown] = React.useState(false);
    const preset = typeof size === "string" ? size : "default";
    const Icon = shown ? IconEyeOff : IconEye;

    React.useImperativeHandle(ref, () => input.current!, []);

    function toggle() {
      const field = input.current;
      // Only while the field has focus: moving a caret in Safari takes focus.
      caret.current =
        field && document.activeElement === field ? [field.selectionStart, field.selectionEnd] : null;
      setShown(!shown);
    }

    // Browsers move the caret when the type changes, so put it back.
    React.useLayoutEffect(() => {
      if (caret.current) input.current?.setSelectionRange(...caret.current);
      caret.current = null;
    }, [shown]);

    // Hidden again as the form goes, so the browser saves it as a password
    // and never as an ordinary text value.
    React.useEffect(() => {
      if (!shown) return;
      const hide = (event: Event) => {
        if (event.target === input.current?.form) setShown(false);
      };
      document.addEventListener("submit", hide, true);
      return () => document.removeEventListener("submit", hide, true);
    }, [shown]);

    return (
      <div data-slot="password-input" className={cn("relative w-full min-w-0", className)}>
        <Input
          ref={input}
          autoCapitalize="none"
          autoCorrect="off"
          // Some browsers send what they spell-check to a server.
          spellCheck={false}
          {...props}
          type={shown ? "text" : "password"}
          size={size}
          disabled={disabled}
          // Edge draws its own reveal button, which would be a second one.
          className={cn(inputPadding[preset], "[&::-ms-reveal]:hidden", inputClassName)}
        />
        <button
          type="button"
          data-slot="password-input-toggle"
          // The name says what a press does, so there is no aria-pressed: with
          // both, "Hide password, pressed" says the opposite of what is true.
          aria-label={shown ? hideLabel : showLabel}
          disabled={disabled}
          onMouseDown={(event) => {
            // A press leaves focus, and a phone's keyboard, in the field.
            if (document.activeElement === input.current) event.preventDefault();
          }}
          onClick={toggle}
          className={cn(
            "absolute inset-y-0 right-0 flex items-center justify-center text-muted-foreground transition-colors hover:text-foreground",
            "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus-ring",
            "disabled:pointer-events-none disabled:opacity-50",
            toggleSizes[preset],
          )}
        >
          <Icon aria-hidden="true" className="size-4" />
        </button>
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
