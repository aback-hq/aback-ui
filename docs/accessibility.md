# Accessibility

Accessibility is part of correctness, not a polish phase. This document states what Aback UI requires and what has actually been verified.

## Requirements for every component

- Prefer semantic HTML: `button` for actions, `a` for navigation, native form controls where possible.
- Every interactive element is reachable and operable by keyboard.
- Focus is visible with at least 3:1 contrast against its background, using `focus-visible`. The theme gives every focusable element a 2px outline in the focus-ring colour; components replace it with their own ring. Before November 2026 the theme removed the outline from plain links and buttons in Chrome and Safari and put nothing back.
- Icon-only controls have an accessible name.
- Decorative icons are hidden from assistive technology.
- A box that scrolls is a Tab stop only while its content overflows. While it is one it needs a name: Table and Code Block supply it, and Scroll Area takes yours.
- State is never communicated by color alone.
- Text meets WCAG AA contrast; the lowest readable tier is `text-muted-foreground` with no opacity reduction.
- Motion respects `prefers-reduced-motion`.
- Windows contrast themes (`forced-colors`) keep focus rings and selected states visible, drawn in the system's own colours.
- Long labels, 200% zoom, and a 320px viewport do not clip essential controls. The site and the components are checked at 320px.
- On touch screens, checkboxes, radios, switches, and slider thumbs have a target larger than the mark, and text fields use 16px text so iOS does not zoom.
- Status messages use `role="status"` or `role="alert"`; errors are associated with the control that caused them.

## Keyboard model

| Pattern | Keys |
| --- | --- |
| Button, switch | Enter, Space |
| Link | Enter |
| Checkbox | Space |
| Dialog, Sheet, Alert Dialog | Escape closes; focus is trapped inside; focus returns to whatever opened it, with or without a trigger, or to the menu's button when a menu item did |
| Dropdown menu | Enter, Space, ArrowDown open; ArrowUp/ArrowDown move; ArrowRight/ArrowLeft open and close a submenu; Home/End jump; Escape closes; typeahead supported |
| Tabs | ArrowLeft/ArrowRight move between tabs; Home/End jump |
| Accordion | Every header is a Tab stop; Enter/Space toggles the focused one; ArrowUp/ArrowDown move between headers; Home/End jump |
| Tooltip | Focus reveals at once, hover after the delay; Escape dismisses |
| Select | Native browser behavior (the component renders a real `select`) |
| Listbox | Enter, Space, or an arrow opens; arrows move; Home/End jump; typing jumps to a match; Enter or Space chooses; Escape closes and focus returns to the trigger |
| Combobox | Enter or Space opens the list and focuses its search field; arrows move the highlight (`aria-selected`) and wrap; Home/End jump; Enter chooses (`aria-checked`); Escape closes and focus returns to the field |
| Slider | ArrowRight/ArrowUp raise and ArrowLeft/ArrowDown lower by one step; PageUp/PageDown by ten; Home/End jump. Each thumb of a range has its own name |
| Radio Group | Tab enters and leaves; arrows move and select |
| Toggle Group | Tab enters and leaves; arrows move focus only; Enter or Space toggles |
| Loading button | Stays focusable with `aria-busy` and `aria-disabled`; Enter, Space, and clicks do nothing until loading ends |
| Segmented Control | Tab enters the group at the chosen option and leaves it; ArrowLeft/ArrowRight choose the next or previous option and skip disabled ones (ArrowUp/ArrowDown in a vertical control) |
| Tab Nav | Tab moves link to link and scrolls each into view clear of the edge fade; Enter follows the link |
| Countdown | Not focusable; `role="timer"` with a name, read on demand, plus one status message when the warning starts and one when time is up |
| Field | Clicking the label focuses the control, or toggles a checkbox or switch. The label also names controls a `label` element cannot, through `aria-labelledby`: a radio group, a single-thumb slider, a dropzone |
| Rating | Native radio group: Tab enters, ArrowRight/ArrowDown add a star, ArrowLeft/ArrowUp remove one, Space selects or clears |
| Dropzone | Tab focuses the hidden file input (the frame shows the ring); Enter or Space opens the picker |
| Copy Button | Enter or Space copies; the result is announced in a polite live region |
| Pagination | Tab moves button to button; the pressed button keeps focus after the page changes, and Previous and Next stay focusable with `aria-disabled` at the ends. In link mode the ends are plain text |
| Table, Scroll Area, Code Block | A Tab stop only while the content overflows; arrows scroll |
| Toast | Alt+T expands the stack and focuses it; Tab moves through the toasts and their buttons; Escape collapses the stack and does not dismiss a toast |
| Skip Link | First Tab stop on the page; Enter moves focus to `#main-content` |
| Table of Contents | Ordinary links; the section in view carries `aria-current="location"` |
| Block preview width | Toggle group: arrows move between Desktop, Tablet, and Mobile |

## Automated checks

- `bun run test` runs component behavior tests and axe checks on representative renders, plus an axe check on every block preview (`website/src/block-previews/blocks.test.tsx`). Those checks have already caught duplicate heading ids, indistinguishable landmarks, and a skipped heading level in block previews.
- `website/src/data/component-docs.test.ts` reads each component's props with the TypeScript compiler and fails when a prop has no row in the API reference, or a row names a prop that does not exist. It does not check the prose, including the keyboard notes.
- axe runs in jsdom. It cannot evaluate computed color contrast, so contrast is verified from measured token pairs in `DESIGN.md` and reviewed visually.
- The docs site is checked for one H1 per page, landmarks, skip link, and keyboard-operable navigation.

## Not yet verified

- Manual screen-reader sessions across NVDA, JAWS, and VoiceOver.
- Browser and assistive-technology combinations outside the current development environment.
- Automated visual regression.

Do not describe Aback UI as WCAG conformant until those reviews are complete. Report gaps as issues with the component, the environment, and the steps to reproduce.
