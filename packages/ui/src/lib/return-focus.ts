import * as React from "react";

/**
 * The element to go back to when an overlay closes. A menu item that opened it
 * is gone by then, so this climbs to the button of the menu it was in.
 */
function findOpener(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  let element = document.activeElement;
  for (let menu = element?.closest('[role="menu"]'); menu; menu = element?.closest('[role="menu"]')) {
    const button = document.getElementById(menu.getAttribute("aria-labelledby") ?? "");
    if (!button) break;
    element = button;
  }
  return element instanceof HTMLElement && element !== document.body ? element : null;
}

/**
 * Gives focus back to whatever had it when an overlay opened. Radix returns
 * focus to the overlay's trigger, and one opened from state has none, which
 * would leave a keyboard user at the top of the page.
 *
 * Call it in a component that mounts when the overlay opens, and pass the
 * result as `onCloseAutoFocus`. Your own handler runs first, and preventing
 * the event's default keeps full control.
 */
export function useReturnFocus(onCloseAutoFocus?: (event: Event) => void) {
  // Read in the first render, before a field with autoFocus inside takes focus.
  const [opener] = React.useState(findOpener);

  return (event: Event) => {
    onCloseAutoFocus?.(event);
    if (event.defaultPrevented || !opener?.isConnected) return;
    // Focus is already somewhere: the person clicked another field beside a
    // non-modal dialog, or the next dialog has opened. Leave it there.
    const active = document.activeElement;
    if (active && active !== document.body) return;
    event.preventDefault();
    opener.focus();
  };
}
