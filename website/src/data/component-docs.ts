export interface ApiRow {
  prop: string;
  type: string;
  defaultValue?: string;
  description: string;
}

export interface KeyboardRow {
  key: string;
  action: string;
}

export interface ComponentDoc {
  api: ApiRow[];
  accessibility: string[];
  keyboard?: KeyboardRow[];
  related: string[];
  note?: string;
}

export const componentDocs: Record<string, ComponentDoc> = {
  calendar: {
    api: [
      {
        prop: "mode",
        type: '"single" | "multiple" | "range"',
        defaultValue: '"single"',
        description:
          "Selection mode. It also determines the shape of selected and the argument passed to onSelect.",
      },
      {
        prop: "selected / onSelect",
        type: "Date | Date[] | DateRange | undefined / (value) => void",
        description:
          "Controlled selection. In range mode the value is { from, to } and either end may be missing while the visitor is choosing.",
      },
      {
        prop: "defaultMonth / month / onMonthChange",
        type: "Date / Date / (month: Date) => void",
        description:
          "The visible month. Use defaultMonth for an initial month and month for full control, such as a month picker.",
      },
      {
        prop: "disabled",
        type: "Matcher | Matcher[]",
        description:
          "Dates that cannot be selected, for example { before: min } or { dayOfWeek: [0, 6] }. Disabled days remain announced but are not focusable targets for selection.",
      },
      {
        prop: "numberOfMonths",
        type: "number",
        defaultValue: "1",
        description:
          "Months rendered at once, side by side from 640px and stacked on a phone. Two suit range selection; check the narrow layout before using more.",
      },
      {
        prop: "captionLayout",
        type: '"label" | "dropdown" | "dropdown-months" | "dropdown-years"',
        defaultValue: '"label"',
        description:
          "Adds month or year dropdowns for jumping across a long range. Keep startMonth and endMonth set so the options stay bounded.",
      },
      {
        prop: "showOutsideDays",
        type: "boolean",
        defaultValue: "true",
        description:
          "Shows the adjacent month's days in the leading and trailing cells. They are styled muted and remain selectable unless disabled.",
      },
      {
        prop: "autoFocus",
        type: "boolean",
        defaultValue: "false",
        description:
          "Moves focus into the grid when the calendar mounts. DatePicker sets this when its popover opens.",
      },
      {
        prop: "labels",
        type: "Partial<Labels>",
        description:
          "Replaces the accessible names, for translation. A day reads as \"Sunday, November 1, 2026\", with Today before it or selected after it when that applies.",
      },
      {
        prop: "classNames / className",
        type: "Partial<ClassNames> / string",
        description:
          "Adjust one slot or add layout around the calendar. Omitted slots keep the Aback token styling.",
      },
      {
        prop: "formatCalendarDate(date, locale, options)",
        type: "(date: Date, locale?: string, options?: Intl.DateTimeFormatOptions) => string",
        description: "The exported formatter behind DatePicker's text, such as Oct 24, 2026. It uses Intl, not a date library.",
      },
    ],
    accessibility: [
      "Days are buttons in a labelled grid, not a pile of divs. The grid announces the month, and each day announces its full date and selected state.",
      "Keyboard navigation follows the ARIA grid pattern: arrows move by day or week, Home and End move within the week, Page Up and Page Down change month, and Shift with Page Up or Page Down changes year.",
      "Disabled dates keep their place in the grid so the month structure does not jump, but they cannot be selected.",
      "The month caption is a polite live region, so a keyboard month change is announced without interrupting the user.",
      "The calendar is a non-modal surface. Do not trap focus in it; inside a dialog, let the dialog own Escape and focus return.",
    ],
    keyboard: [
      { key: "Arrow keys", action: "Move focus by one day or one week." },
      { key: "Home / End", action: "Move to the first or last day of the focused week." },
      { key: "Page Up / Page Down", action: "Move to the previous or next month." },
      { key: "Shift + Page Up / Page Down", action: "Move to the previous or next year." },
      { key: "Enter / Space", action: "Select the focused day." },
    ],
    related: ["date-picker", "popover", "field"],
    note:
      "Dates are local calendar days. If the value must represent an instant across time zones, store an ISO timestamp and convert deliberately rather than passing a UTC midnight into the grid.",
  },
  combobox: {
    api: [
      {
        prop: "options",
        type: "ComboboxOption[]",
        description:
          "The list: { value, label, description?, icon?, group?, keywords?, disabled? }. Labels are visible and searchable; keywords add hidden search terms. Options with the same group are listed together under it.",
      },
      {
        prop: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        description:
          "Controlled or uncontrolled choice. The field shows the label of the matching option. Clearing passes an empty string. With `multiple`, all three use string[].",
      },
      {
        prop: "multiple",
        type: "boolean",
        defaultValue: "false",
        description:
          "Takes any number of choices. The list stays open while choosing, and picking a chosen option again removes it.",
      },
      {
        prop: "placeholder",
        type: "string",
        defaultValue: '"Select an option"',
        description: "Shown in the field when nothing is chosen.",
      },
      {
        prop: "searchPlaceholder / emptyMessage",
        type: "string / ReactNode",
        defaultValue: '"Search" / "No matching options."',
        description:
          "Copy for the search field and the no-results state. Give a recovery hint rather than only saying nothing matched.",
      },
      {
        prop: "clearable / clearLabel",
        type: "boolean / string",
        defaultValue: 'false / "Clear"',
        description: "Adds a row under the list that empties the field. It shows only while something is chosen.",
      },
      {
        prop: "onSearchChange / shouldFilter",
        type: "(search: string) => void / boolean",
        defaultValue: "- / true",
        description:
          "For results from a server, load matching options in `onSearchChange` and set `shouldFilter` to false, so `options` are shown as given. Closing the list after a search calls it with an empty string.",
      },
      {
        prop: "loading / loadingMessage",
        type: "boolean / ReactNode",
        defaultValue: 'false / "Loading options"',
        description: "Shows a spinner and a status message in place of the options while they are fetched.",
      },
      {
        prop: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Called when the list opens or closes, for example to load the options the first time.",
      },
      {
        prop: "size",
        type: '"sm" | "default"',
        defaultValue: '"default"',
        description: "Field height: 32 or 36 pixels.",
      },
      {
        prop: "disabled",
        type: "boolean",
        description:
          "Disables the field and leaves its value out of a native form. Use aria-describedby to explain why when the reason is not obvious.",
      },
      {
        prop: "name",
        type: "string",
        description:
          "Renders a hidden input so the value submits with a native form. With `multiple` there is one entry per choice.",
      },
      {
        prop: "id / aria-label / aria-labelledby / aria-describedby / aria-invalid / aria-required",
        type: "string / string / string / string / boolean / boolean",
        description:
          "Labelling for the field. Field sets these for you when Combobox is its child. Use aria-label only when there is no visible label.",
      },
      {
        prop: "className / triggerClassName / align",
        type: 'string / string / "start" | "center" | "end"',
        defaultValue: '- / - / "start"',
        description:
          "`className` goes on the outer box, `triggerClassName` on the field, and `align` places the list against the field.",
      },
    ],
    accessibility: [
      "The field is a button with role combobox. It is named by its label and its text is the choice, so a screen reader hears both.",
      "It opens a dialog with a search field and a listbox. Focus goes to the search field and stays there while the arrow keys move the highlight.",
      "`aria-selected` marks the highlighted option and `aria-checked` marks what is chosen. A check icon and a heavier label show the choice too, so it does not depend on colour.",
      "The list opens on the current choice, scrolled into view.",
      "Disabled options stay in the list with aria-disabled, so the option set does not change shape between searches.",
      "Name it with a Field, a Label pointing at its id, or aria-label. The placeholder is not a label.",
    ],
    keyboard: [
      { key: "Enter / Space", action: "Open the list from the field." },
      { key: "ArrowDown / ArrowUp", action: "Move the highlight through the matching options, wrapping at the ends." },
      { key: "Home / End", action: "Move the highlight to the first or last option." },
      { key: "Enter", action: "Choose the highlighted option. The list closes, or stays open with `multiple`." },
      { key: "Tab", action: "Move from the search field to the clear row, when there is one." },
      { key: "Escape", action: "Close the list and return focus to the field." },
    ],
    related: ["select", "command", "popover"],
    note:
      "Use Combobox when the option set is long enough to need search. For a short, fixed set, the native Select is simpler and keeps the platform's mobile picker. Search ignores case and accents, and ranks a match at the start of a label first.",
  },
  "date-picker": {
    api: [
      {
        prop: "value / onChange",
        type: "Date | undefined / (date: Date | undefined) => void",
        description:
          "The chosen date. The consumer owns the value, so the field does not drift out of sync with a form library. In DateRangePicker both use DateRange, which is { from, to }, and the first click passes `from` alone.",
      },
      {
        prop: "placeholder",
        type: "string",
        defaultValue: '"Pick a date"',
        description:
          "Shown when there is no value. It is never the only label for the field. DateRangePicker says Pick a date range.",
      },
      {
        prop: "min / max",
        type: "Date / Date",
        description:
          "Bounds for selectable dates. Days outside the bounds are rendered disabled and cannot be chosen from the grid.",
      },
      {
        prop: "locale / format",
        type: "string / (date: Date) => string",
        description:
          "Controls the field's text. The default uses Intl.DateTimeFormat with the visitor's locale, so no date library is required. Until the page is running it is written in en-US, so it matches the server.",
      },
      {
        prop: "clearable / clearLabel",
        type: "boolean / string",
        defaultValue: 'true / "Clear date"',
        description:
          "Lets the visitor empty the field, with an action under the calendar or by choosing the selected day again. Set `clearable` to false for required fields. DateRangePicker says Clear range.",
      },
      {
        prop: "disabled",
        type: "boolean",
        description: "Disables the field.",
      },
      {
        prop: "name",
        type: "string",
        description:
          "DatePicker renders a hidden input with a yyyy-mm-dd value for native form submission. DateRangePicker has no name because a range is two values; submit the two dates explicitly.",
      },
      {
        prop: "defaultMonth",
        type: "Date",
        description: "The month shown when nothing is chosen. A chosen date opens on its own month.",
      },
      {
        prop: "DateRangePicker numberOfMonths",
        type: "number",
        defaultValue: "1",
        description: "Months shown at once, side by side on wide screens.",
      },
      {
        prop: "id / aria-label / aria-labelledby / aria-describedby / aria-invalid / aria-required",
        type: "string / string / string / string / boolean / boolean",
        description:
          "Labelling for the field. Field sets these for you when the picker is its child. `aria-required` is accepted but not rendered, because a button cannot carry it: say required in the label.",
      },
      {
        prop: "className / align",
        type: 'string / "start" | "center" | "end"',
        defaultValue: '- / "start"',
        description: "Layout for the outer box, and where the calendar sits against the field.",
      },
    ],
    accessibility: [
      "The field is a button, not a text input pretending to be a calendar. Enter or Space opens the dialog.",
      "The chosen date is the button's text and also its description, so it is still read when a label names the button.",
      "Focus moves into the calendar grid when the popover opens, and Escape closes it and returns focus to the trigger.",
      "The dialog is labelled Choose a date or Choose a date range, so it is not anonymous.",
      "The clear action is a real button inside the popover; clearing does not rely on a decorative icon on the trigger.",
      "A DatePicker with a name submits an ISO yyyy-mm-dd value, preserving native form behavior and server-side parsing.",
    ],
    keyboard: [
      { key: "Enter / Space", action: "Open the calendar from the field." },
      { key: "Arrow keys / Home / End", action: "Move through days in the open calendar." },
      { key: "Page Up / Page Down", action: "Change month; add Shift to change year." },
      { key: "Enter / Space", action: "Choose the focused day." },
      { key: "Escape", action: "Close without changing the value and return focus to the field." },
    ],
    related: ["calendar", "popover", "field"],
    note:
      "A range takes two clicks. The first sets only the start, so the calendar stays open until the second sets the end; the same day twice is a one-day range. A click after a finished range starts a new one.",
  },
  collapsible: {
    api: [
      {
        prop: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Controlled or uncontrolled visibility.",
      },
      {
        prop: "CollapsibleTrigger asChild",
        type: "boolean",
        defaultValue: "false",
        description:
          "Puts the trigger's behavior on a child button. The trigger has no styles of its own. The child keeps its native semantics.",
      },
      {
        prop: "CollapsibleContent forceMount",
        type: "boolean",
        defaultValue: "false",
        description:
          "Keeps closed content in the DOM for search or measurement. Hide it visually and from assistive technology.",
      },
      {
        prop: "className",
        type: "string",
        description: "Layout adjustments only. The content is overflow-hidden so animated height cannot escape.",
      },
    ],
    accessibility: [
      "Radix sets aria-expanded on the trigger, and aria-controls while it is open. Collapsed content is not rendered.",
      "The trigger is a real button. If you use asChild, keep the child focusable and do not nest another interactive control inside it.",
      "Do not animate height with a fixed pixel value; let the content size itself or use the Radix content-height variable.",
      "A collapsible is not navigation. Use Accordion when several related sections form one set, and Tabs when the content is a view switch.",
    ],
    keyboard: [
      { key: "Enter / Space", action: "Open or close the content from the trigger." },
    ],
    related: ["accordion", "tabs", "card"],
  },
  "hover-card": {
    api: [
      {
        prop: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Controlled or uncontrolled visibility, usually left to hover and focus.",
      },
      {
        prop: "openDelay / closeDelay",
        type: "number",
        defaultValue: "700 / 300",
        description: "Milliseconds before opening or closing. Keep the open delay long enough to avoid accidental cards.",
      },
      {
        prop: "HoverCardContent align / sideOffset",
        type: '"start" | "center" | "end" / number',
        defaultValue: '"center" / 8',
        description: "Placement relative to the trigger.",
      },
      {
        prop: "HoverCardTrigger asChild",
        type: "boolean",
        defaultValue: "false",
        description: "The trigger is an anchor. Use asChild to put the behavior on your own link or button.",
      },
      {
        prop: "HoverCardContent className",
        type: "string",
        description: "Width and layout adjustments. The default is 256px.",
      },
    ],
    accessibility: [
      "The card supplements the trigger; it must never be the only way to reach essential information or an action.",
      "Radix opens it on hover and keyboard focus, so a focusable trigger (link or button) is required. Touch users cannot hover: make the same destination reachable by tapping the trigger.",
      "Keep the content short and non-interactive. Links inside the card are taken out of the Tab order; interactive content belongs in Popover, where focus and dismissal are explicit.",
      "The card has no role and focus does not move into it, so a screen reader may never mention it. Keep the trigger text meaningful without the card.",
    ],
    keyboard: [
      { key: "Tab", action: "Focus the trigger, which opens the card after the open delay." },
      { key: "Escape", action: "Close the card. Focus stays on the trigger." },
    ],
    related: ["tooltip", "popover", "avatar"],
    note:
      "HoverCard has no built-in close button and is not a dialog. Do not place destructive actions or required form controls inside it.",
  },
  pagination: {
    api: [
      {
        prop: "page / pageCount",
        type: "number",
        description: "Current page (1-based) and the number of pages. Values are clamped to the valid range.",
      },
      {
        prop: "onPageChange",
        type: "(page: number) => void",
        description: "Called when a page button is activated. Required in button mode.",
      },
      {
        prop: "hrefFor",
        type: "(page: number) => string",
        description:
          "Renders real links instead of buttons. Use this for server-rendered lists so URLs remain shareable.",
      },
      {
        prop: "linkComponent",
        type: "ElementType<{ href: string }>",
        defaultValue: '"a"',
        description:
          "The component for the links `hrefFor` makes, such as your router's `Link`, so changing page does not reload the app.",
      },
      {
        prop: "siblingCount",
        type: "number",
        defaultValue: "1",
        description: "Pages shown on each side of the current page before collapsing into an ellipsis.",
      },
      {
        prop: "labels",
        type: "{ previous?, next?, navigation?, page? }",
        description:
          "Localized control labels. The navigation label defaults to Pagination. `page` is a function that returns a page number's accessible name, Go to page 3 by default.",
      },
      {
        prop: "getPageItems(page, pageCount, siblingCount)",
        type: '(page: number, pageCount: number, siblingCount?: number) => (number | "ellipsis")[]',
        description: "The exported helper that decides which pages to show, for your own layout.",
      },
    ],
    accessibility: [
      "Renders a nav landmark with an accessible name, so it appears in the landmark list and can be skipped.",
      "The current page has aria-current=page. In button mode it is a button that does nothing, so focus stays on it after the page changes.",
      "Previous on the first page and Next on the last are aria-disabled buttons that keep focus. With `hrefFor` they are plain text, because there is no page to link to.",
      "Use hrefFor whenever the list has real URLs; buttons alone lose deep links, back/forward, and open-in-new-tab.",
      "Ellipses are decorative and hidden from assistive technology. Every other page number has a descriptive accessible name.",
    ],
    related: ["table", "button", "empty-state"],
    note:
      "Keep the page size stable across navigation. Focus stays on the pressed button; move it to the results heading yourself when people should read the new page from the top.",
  },
  command: {
    api: [
      {
        prop: "label",
        type: "string",
        description:
          "Accessible name for the search input. cmdk renders a visually hidden label from it. Required on Command; CommandDialog uses its title.",
      },
      {
        prop: "shouldFilter / filter",
        type: "boolean / (value: string, search: string, keywords?: string[]) => number",
        defaultValue: "true / fuzzy match",
        description:
          "Filters items by the query. Turn it off when results come from a server and you filter them yourself. `filter` replaces the ranking: 0 hides an item and 1 is the best match.",
      },
      {
        prop: "commandFilter(value, search, keywords)",
        type: "(value: string, search: string, keywords?: string[]) => number",
        description:
          "An exported `filter` for lists of names. It ignores case and accents, needs every typed word, and ranks a match at the start of the name first. The first keyword is taken as the name.",
      },
      {
        prop: "CommandDialog open / onOpenChange",
        type: "boolean / (open: boolean) => void",
        description: "Renders the palette in a modal Dialog.",
      },
      {
        prop: "CommandDialog title / description",
        type: "string / string",
        defaultValue: '"Command palette" / "Search for a command to run."',
        description: "Visually hidden but announced. The title also names the search input.",
      },
      {
        prop: "CommandDialog showCloseButton / closeLabel / className",
        type: "boolean / string / string",
        defaultValue: 'true / "Close" / -',
        description: "The close button, its accessible name for translation, and layout for the panel.",
      },
      {
        prop: "CommandDialog commandProps",
        type: "CommandProps",
        description:
          "Props for the Command inside the dialog, such as `filter` for your own ranking, `shouldFilter` for server results, or `loop`.",
      },
      {
        prop: "CommandInput wrapperClassName / children",
        type: "string / ReactNode",
        description:
          "Classes for the row around the input, such as its height, and content at the end of that row, such as a hint.",
      },
      {
        prop: "CommandItem value / keywords / onSelect",
        type: "string / string[] / (value: string) => void",
        description:
          "The value and extra keywords used for filtering, and the callback that runs on click or Enter.",
      },
      {
        prop: "CommandGroup heading",
        type: "ReactNode",
        description: "A visible heading that also names the group.",
      },
      {
        prop: "CommandList / CommandEmpty / CommandSeparator",
        type: "components",
        description: "The scrolling list, the message when nothing matches, and a divider.",
      },
      {
        prop: "CommandShortcut",
        type: "component",
        description:
          "A right-aligned keyboard hint. It is decorative text; the action must remain understandable without it.",
      },
    ],
    accessibility: [
      "The `label` prop is not decoration: it names the combobox input. Without it the input is announced as an unnamed edit field.",
      "CommandDialog renders a real Dialog with an accessible title and description, focus trapping, Escape, and focus return.",
      "cmdk manages the combobox, listbox, and option roles and aria-activedescendant. aria-selected marks the highlighted item, the one Enter runs; use aria-checked on an item to mark a current choice.",
      "The highlighted item has a filled row and a bar at its edge. Focus stays in the search field.",
      "Filtering keeps the list in sync with aria-activedescendant. Keep items short and do not put a second interactive control inside an item.",
    ],
    keyboard: [
      { key: "ArrowUp / ArrowDown", action: "Move the active option." },
      { key: "Home / End", action: "Move to the first or last option." },
      { key: "Enter", action: "Run the active option." },
      { key: "Escape", action: "Close the dialog and return focus to what opened it." },
    ],
    related: ["dialog", "dropdown-menu", "popover"],
    note:
      "Open the palette with an explicit trigger or a global shortcut. If you advertise ⌘K, implement it and show Ctrl K on non-Apple platforms.",
  },
  slider: {
    api: [
      {
        prop: "label",
        type: "string",
        description:
          "Accessible name for the thumb. Required unless you pass aria-label, or aria-labelledby pointing at a visible label.",
      },
      {
        prop: "thumbLabels",
        type: "string[]",
        description:
          'A name for each thumb of a range, such as ["Lowest price", "Highest price"]. Without it, two thumbs labelled Price are named "Price, minimum" and "Price, maximum".',
      },
      {
        prop: "value / defaultValue / onValueChange",
        type: "number[] / number[] / (value: number[]) => void",
        description: "Controlled or uncontrolled value. The array holds one entry per thumb.",
      },
      {
        prop: "min / max / step",
        type: "number",
        defaultValue: "0 / 100 / 1",
        description: "Range and increment. Keep steps coarse enough to hit with a keyboard.",
      },
      {
        prop: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: "Slider direction. All four arrow keys work either way.",
      },
      {
        prop: "disabled",
        type: "boolean",
        description: "Prevents interaction and reduces opacity.",
      },
    ],
    accessibility: [
      "Renders role slider on each thumb with aria-valuenow, aria-valuemin, and aria-valuemax.",
      "Every thumb needs a name from label, aria-label, or aria-labelledby. A visible label and value beside the slider is the clearest pattern.",
      "aria-labelledby, which is what Field sets, names a single thumb only. Give a range a label, an aria-label, or thumbLabels as well, or its thumbs are called just minimum and maximum. With more than two thumbs, use thumbLabels.",
      "The square thumb follows the Aback geometry. The thumb's position shows the value as well as the fill does, not colour alone. The slider does not print the number.",
      "On touch screens the target is larger than the 16px thumb.",
    ],
    keyboard: [
      { key: "ArrowRight / ArrowUp", action: "Raise the value by one step." },
      { key: "ArrowLeft / ArrowDown", action: "Lower the value by one step." },
      { key: "Home / End", action: "Move the lowest thumb to the minimum, or the highest to the maximum." },
      { key: "PageUp / PageDown", action: "Raise or lower the value by ten steps. Shift with an arrow key does the same." },
    ],
    related: ["input", "progress", "field"],
  },
  "scroll-area": {
    api: [
      {
        prop: "scrollbarVisibility",
        type: '"auto" | "always" | "scroll" | "hover"',
        defaultValue: '"hover"',
        description:
          "When the custom scrollbar appears. Use always for a container that must advertise overflow at rest.",
      },
      {
        prop: "orientation",
        type: '"vertical" | "horizontal" | "both"',
        defaultValue: '"vertical"',
        description: "The directions that get a scrollbar.",
      },
      {
        prop: "aria-label / aria-labelledby",
        type: "string",
        description:
          "Names the scroll region. Give it a name when the content is a distinct list or panel.",
      },
      {
        prop: "className",
        type: "string",
        description: "Set a height or width; the root clips and the viewport scrolls.",
      },
    ],
    accessibility: [
      "While the content overflows, the viewport is a Tab stop, so the arrow keys can scroll it. When everything fits it is not.",
      "When a name is provided, the viewport becomes a named region landmark. Do not wrap it in another landmark with the same name.",
      "The scrollbar thumb uses the published scrollbar tokens and is visible in both themes.",
      "Do not put the only copy of essential content in a fixed-height scroller; keep the full content reachable and avoid nested scroll areas.",
    ],
    keyboard: [
      { key: "Tab", action: "Focus the area while its content overflows." },
      { key: "Arrow keys", action: "Scroll the focused area." },
    ],
    related: ["table", "card", "sheet"],
  },
  "alert-dialog": {
    api: [
      {
        prop: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Controlled or uncontrolled visibility.",
      },
      {
        prop: "AlertDialogAction / AlertDialogCancel",
        type: "component",
        description:
          "Both close the dialog. Action runs its onClick; Cancel dismisses. Always include Cancel: focus starts on it.",
      },
      {
        prop: "AlertDialogAction variant",
        type: "Button variant",
        defaultValue: '"default"',
        description: "Use destructive for an action that deletes something or cannot be undone.",
      },
      {
        prop: "AlertDialogTitle / AlertDialogDescription",
        type: "component",
        description:
          "Title names the decision and is required. Description states the consequence in one or two sentences.",
      },
      {
        prop: "AlertDialogContent onCloseAutoFocus",
        type: "(event: Event) => void",
        description:
          "Runs as focus goes back to what opened the dialog. Call `event.preventDefault()` and focus something else to send it elsewhere.",
      },
      {
        prop: "AlertDialogContent className",
        type: "string",
        description: "Layout adjustments only.",
      },
    ],
    accessibility: [
      "Renders role alertdialog, which screen readers announce as a decision that needs a response.",
      "Focus starts on Cancel and stays inside. Escape closes the dialog; a click outside does not.",
      "Closing returns focus to whatever opened the dialog, with or without a trigger. When a menu item opened it, focus goes to the menu's button.",
      "Use this pattern only when the action is destructive or irreversible; routine forms belong in Dialog.",
      "The action button must name the verb (Delete project), not Yes, so the choice is clear out of context.",
    ],
    keyboard: [
      { key: "Escape", action: "Close without running the action." },
      { key: "Tab / Shift+Tab", action: "Move between Cancel and the action." },
      { key: "Enter / Space", action: "Activate the focused button." },
    ],
    related: ["dialog", "sheet", "button"],
    note:
      "The action is not a red button by default. Set `variant` to destructive when the consequence warrants it, and keep the label specific either way. For a dialog that waits for the action and shows its errors, use Confirm Dialog.",
  },
  avatar: {
    api: [
      {
        prop: "size",
        type: '"xs" | "sm" | "default" | "lg" | "xl"',
        defaultValue: '"default"',
        description: "Sets the square footprint and the fallback type size.",
      },
      {
        prop: "AvatarImage src / alt",
        type: "string / string",
        description: "Alt text is required when the avatar identifies a person. Use an empty alt for a decorative avatar.",
      },
      {
        prop: "AvatarFallback name",
        type: "string",
        description:
          "Shows this person's initials while the image loads and whenever it fails. Leave it out to pass your own children, such as an icon.",
      },
      {
        prop: "getInitials(name)",
        type: "(name: string) => string",
        description:
          "The exported helper behind it. Aditi Rao is AR, Prince is P, and an email address uses the part before the @.",
      },
      {
        prop: "className",
        type: "string",
        description: "Layout adjustments only.",
      },
      {
        prop: "AvatarGroup max / total / size",
        type: "number / number / AvatarSize",
        defaultValue: '- / - / "default"',
        description: "Overlap avatars, collapse the rest into a +N count, and count people beyond the rendered ones. Size the count to match the avatars.",
      },
    ],
    accessibility: [
      "The image keeps real alt text. If the person's name appears next to it, the avatar is decorative and the alt can be empty.",
      "Initials are a fallback, not a substitute for the name in the surrounding row.",
      "Do not signal presence or role with avatar colour alone; add text or a labelled status.",
      "The square shape is deliberate. Do not add rounded-full for a circle that conflicts with the system geometry.",
      "AvatarGroup is a group; name it with aria-label. The overflow count reads as \"and 5 more\".",
    ],
    related: ["badge", "card", "table"],
  },
  popover: {
    api: [
      {
        prop: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Controlled or uncontrolled visibility.",
      },
      {
        prop: "PopoverContent align / sideOffset",
        type: '"start" | "center" | "end" / number',
        defaultValue: '"center" / 6',
        description: "Placement relative to the trigger.",
      },
      {
        prop: "PopoverContent aria-label / aria-labelledby",
        type: "string",
        description: "The panel is a dialog and needs a name.",
      },
      {
        prop: "PopoverContent className",
        type: "string",
        description:
          "Width and layout adjustments. The default is 288px. A panel taller than the space beside the trigger scrolls.",
      },
      {
        prop: "PopoverAnchor",
        type: "component",
        description: "Places the panel against this element instead of the trigger.",
      },
    ],
    accessibility: [
      "Content renders in a portal with role dialog and is not modal by default, so the page remains reachable.",
      "Focus moves to the first control in the panel when it opens.",
      "Escape closes the panel and returns focus to the trigger; clicking outside also dismisses it.",
      "Give the panel a name with a heading and aria-labelledby, or aria-label when the content has no heading.",
      "Use Popover for interactive content. A sentence of explanation belongs in Tooltip, and a blocking decision belongs in Dialog.",
    ],
    keyboard: [
      { key: "Enter / Space", action: "Open the popover from the trigger." },
      { key: "Tab / Shift+Tab", action: "Move through the controls inside the panel, wrapping at the ends." },
      { key: "Escape", action: "Close and return focus to the trigger." },
    ],
    related: ["tooltip", "dropdown-menu", "dialog"],
  },
  progress: {
    api: [
      {
        prop: "value",
        type: "number | null",
        description:
          "Completed amount. Leave it out or pass null when the total is unknown: a bar travels along the track and no value is announced.",
      },
      {
        prop: "max",
        type: "number",
        defaultValue: "100",
        description: "Upper bound of the value range.",
      },
      {
        prop: "label",
        type: "string",
        description:
          "Accessible name and visible caption. Required unless you pass aria-label or aria-labelledby.",
      },
      {
        prop: "showValue",
        type: "boolean",
        defaultValue: "false",
        description: "Shows the rounded percentage beside the label, or indeterminateLabel while the value is unknown.",
      },
      {
        prop: "indeterminateLabel",
        type: "string",
        defaultValue: '"Working"',
        description: "The words shown in place of the percentage while the value is unknown. Needs showValue.",
      },
      {
        prop: "indicatorClassName",
        type: "string",
        description: "Colour override for a semantic result, used sparingly.",
      },
    ],
    accessibility: [
      "Renders role progressbar with aria-valuenow, aria-valuemin, and aria-valuemax.",
      "The bar needs a name. Use a visible label when the work has a subject, and aria-label when the layout cannot fit one.",
      "Indeterminate work announces no number. Add a status message when the job starts and when it finishes.",
      "Under prefers-reduced-motion the fill changes without a transition, and the travelling bar becomes a still, faded bar across the whole track, so it does not read as a percentage.",
    ],
    related: ["spinner", "skeleton", "alert"],
  },
  "radio-group": {
    api: [
      {
        prop: "value / defaultValue / onValueChange",
        type: "string / string / (value: string) => void",
        description: "Controlled or uncontrolled selection.",
      },
      {
        prop: "orientation",
        type: '"horizontal" | "vertical"',
        description: "Limits the arrow keys to one direction. Without it all four work.",
      },
      {
        prop: "RadioGroupItem value",
        type: "string",
        description: "The value submitted and announced for this option. Required.",
      },
      {
        prop: "disabled",
        type: "boolean",
        description: "On the group or on one RadioGroupItem, removes it from interaction.",
      },
      {
        prop: "name / required",
        type: "string / boolean",
        description: "Native form integration through a hidden input managed by Radix.",
      },
      {
        prop: "aria-label / aria-labelledby",
        type: "string",
        description: "Names the group. Field sets aria-labelledby for you when the group is its child.",
      },
    ],
    accessibility: [
      "Radix exposes radiogroup and radio roles with aria-checked and a single tab stop for the group.",
      "Arrow keys move between options and select as they go; Tab enters and leaves the group.",
      "Associate a visible label with every item using htmlFor. Do not rely on the option value alone.",
      "The checked state uses a solid fill and an inner mark, not colour alone. The square indicator is intentional.",
    ],
    keyboard: [
      { key: "Tab", action: "Enter or leave the group." },
      { key: "ArrowDown / ArrowRight", action: "Move to the next option and select it." },
      { key: "ArrowUp / ArrowLeft", action: "Move to the previous option and select it." },
      { key: "Space", action: "Select the focused option without moving." },
    ],
    related: ["checkbox", "switch", "field"],
  },
  sheet: {
    api: [
      {
        prop: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Controlled or uncontrolled visibility.",
      },
      {
        prop: "SheetContent side",
        type: '"top" | "right" | "bottom" | "left"',
        defaultValue: '"right"',
        description: "Edge the panel slides in from. Right suits settings and filters.",
      },
      {
        prop: "SheetContent padding",
        type: '"default" | "none"',
        defaultValue: '"default"',
        description:
          "none is for content that runs to the edges, such as a navigation list. default is 24px, and more where a phone's notch or home bar needs it.",
      },
      {
        prop: "SheetContent showCloseButton / closeLabel",
        type: "boolean / string",
        defaultValue: 'true / "Close"',
        description: "Renders a labelled 32px close control in the top corner. Translate its name with closeLabel.",
      },
      {
        prop: "SheetHeader / SheetBody / SheetFooter",
        type: "component",
        description:
          "Put long content in SheetBody: it scrolls while the header and footer stay in view. Without a SheetBody the whole panel scrolls.",
      },
      {
        prop: "SheetTitle / SheetDescription",
        type: "component",
        description: "Title is the accessible name and is required. Description supplies the accessible description.",
      },
      {
        prop: "SheetContent onCloseAutoFocus",
        type: "(event: Event) => void",
        description:
          "Runs as focus goes back to what opened the sheet. Call `event.preventDefault()` and focus something else to send it elsewhere.",
      },
      {
        prop: "SheetContent className",
        type: "string",
        description: "Set the width of a left or right sheet here. The default is three quarters of the screen, up to 384px.",
      },
    ],
    accessibility: [
      "Renders a modal dialog, traps focus, locks background scroll, and closes on Escape.",
      "Closing returns focus to whatever opened the sheet, with or without a SheetTrigger. When a menu item opened it, focus goes to the menu's button.",
      "Always render SheetTitle. If the design shows no title, hide it visually instead of omitting the accessible name.",
      "The panel scrolls internally and is capped at 85dvh on top and bottom edges, so long forms stay reachable.",
      "The close button has a screen-reader label. Do not make the overlay the only way to dismiss the sheet.",
    ],
    keyboard: [
      { key: "Escape", action: "Close and return focus to what opened the sheet." },
      { key: "Tab / Shift+Tab", action: "Cycle focus inside the panel." },
      { key: "Enter / Space", action: "Activate the focused control." },
    ],
    related: ["dialog", "alert-dialog", "popover"],
    note: "A form inside a sheet does not submit a form the sheet was rendered in.",
  },
  "toggle-group": {
    api: [
      {
        prop: "type",
        type: '"single" | "multiple"',
        description: "One active option or several. Required.",
      },
      {
        prop: "value / defaultValue / onValueChange",
        type: "string | string[] / string | string[] / (value) => void",
        description:
          "Controlled or uncontrolled selection, shaped by type. In single mode, pressing the active item turns it off and passes an empty string.",
      },
      {
        prop: "variant",
        type: '"default" | "outline"',
        defaultValue: '"default"',
        description:
          "Every item takes it. outline gives the items a surface and the input border colour. The group draws the outer frame and the dividers either way.",
      },
      {
        prop: "size",
        type: '"sm" | "default" | "lg"',
        defaultValue: '"default"',
        description: "Item height: 32, 36, or 40 pixels. Every item takes it.",
      },
      {
        prop: "ToggleGroupItem value",
        type: "string",
        description: "Identifies the option. Required, and must be unique.",
      },
      {
        prop: "ToggleGroupItem variant / size",
        type: '"default" | "outline" / "sm" | "default" | "lg"',
        defaultValue: "The group's",
        description: "Overrides the group's variant or size for one item.",
      },
    ],
    accessibility: [
      "In single mode Radix exposes a radiogroup with radio items. In multiple mode the group is a toolbar and each item is a button with aria-pressed.",
      "The group is a single tab stop. Arrow keys move focus between items and do not change the selection.",
      "Icon-only items need an aria-label. Do not rely on the glyph or the selected fill to explain the action.",
      "Use the group for view state such as alignment or density. For settings that save, use Switch or Checkbox.",
    ],
    keyboard: [
      { key: "Tab", action: "Enter or leave the group." },
      { key: "Arrow keys", action: "Move focus between items, wrapping at the ends." },
      { key: "Home / End", action: "Move focus to the first or last item." },
      { key: "Space / Enter", action: "Toggle the focused item." },
    ],
    related: ["tabs", "button", "radio-group"],
  },
  accordion: {
    api: [
      {
        prop: "type",
        type: '"single" | "multiple"',
        description: "Whether one or several panels can be open at once. Required.",
      },
      {
        prop: "collapsible",
        type: "boolean",
        defaultValue: "false",
        description: "In single mode, allows the open panel to close when activated again.",
      },
      {
        prop: "defaultValue",
        type: "string | string[]",
        description: "Panels open on first render in uncontrolled mode.",
      },
      {
        prop: "value / onValueChange",
        type: "string | string[] / (value) => void",
        description: "Controlled open state. Use either the uncontrolled or controlled API.",
      },
      {
        prop: "AccordionItem value",
        type: "string",
        description: "Identifies the panel. Required, and must be unique.",
      },
      {
        prop: "AccordionContent forceMount",
        type: "boolean",
        description: "Keeps closed answers in the DOM for SEO. Pair with hidden styling.",
      },
    ],
    accessibility: [
      "Each trigger is a real button inside an h3, with aria-expanded and aria-controls managed by Radix. An open panel is a region named by its trigger.",
      "Every header is its own Tab stop. Arrow keys, Home, and End also move between headers.",
      "Closed content is unmounted by default. Pass forceMount when the answer must exist in the initial HTML.",
      "The chevron is decorative and hidden from assistive technology; the label alone names the control.",
    ],
    keyboard: [
      { key: "Enter / Space", action: "Toggle the focused panel." },
      { key: "ArrowDown / ArrowUp", action: "Move focus to the next or previous header, wrapping at the ends." },
      { key: "Home / End", action: "Move focus to the first or last header." },
    ],
    related: ["tabs", "card", "dialog"],
    note:
      "Avoid fixed max heights on answers. The content animates from its measured height so long localized text is never clipped.",
  },
  alert: {
    api: [
      {
        prop: "variant",
        type: '"info" | "success" | "warning" | "destructive" | "muted"',
        defaultValue: '"info"',
        description: "Sets the semantic tone and surface. It never changes the accessible role.",
      },
      {
        prop: "icon",
        type: "boolean | ReactNode",
        defaultValue: "false",
        description:
          "Leads with an icon. `true` shows the variant's own; pass an icon to use another one, with aria-hidden.",
      },
      {
        prop: "role",
        type: '"alert" | "status"',
        description:
          "Set explicitly. Use alert for an error that interrupts, and status for a confirmation.",
      },
      {
        prop: "AlertTitle / AlertDescription",
        type: "component",
        description: "The title and the text under it. Directly inside Alert they stack in one column beside the icon.",
      },
      {
        prop: "className",
        type: "string",
        description: "Layout adjustments only. Do not override the semantic colors.",
      },
    ],
    accessibility: [
      "Color alone does not say what kind of message it is. Set `icon` and write a title that does; neither is added for you.",
      "Error messages should use role alert and sit next to the control or action that caused them.",
      "A static informational alert needs no live role; adding one announces content on first paint.",
      "Description text inherits the variant color, which meets AA on its tinted surface.",
    ],
    related: ["badge", "field", "dialog"],
  },
  badge: {
    api: [
      {
        prop: "variant",
        type: '"default" | "secondary" | "outline" | "brand" | "success" | "warning" | "danger" | "info" | "destructive" | "muted"',
        defaultValue: '"secondary"',
        description: "Semantic label style. Success, warning, danger, and info are soft status surfaces; destructive is a solid fill.",
      },
      {
        prop: "dot",
        type: "boolean",
        defaultValue: "false",
        description: "Leads with a small square dot in the badge colour, for live, beta, and planned states. It is decorative.",
      },
      {
        prop: "className",
        type: "string",
        description: "Use for a mono registry type or similar metadata treatment.",
      },
    ],
    accessibility: [
      "A badge is a label, not a control. It has no hover state and no keyboard behavior.",
      "Keep the text meaningful without the color, since color is supplementary.",
      "For a status that changes, wrap the badge in a live region or pair it with visible text.",
      "Do not put an icon-only badge in place of a labeled action.",
    ],
    related: ["card", "alert", "table"],
  },
  breadcrumbs: {
    api: [
      {
        prop: "items",
        type: "{ label: ReactNode; href?: string }[]",
        description: "Ordered trail. The last item renders as the current page. Required.",
      },
      {
        prop: "linkComponent",
        type: "ElementType<{ href: string }>",
        defaultValue: '"a"',
        description:
          "The component for the links, such as your router's `Link`, so moving between pages does not reload the app.",
      },
      {
        prop: "aria-label",
        type: "string",
        defaultValue: '"Breadcrumb"',
        description: "Names the navigation landmark.",
      },
      {
        prop: "className",
        type: "string",
        description: "Layout adjustments only.",
      },
    ],
    accessibility: [
      "Renders nav and ol semantics, with a chevron separator hidden from assistive technology.",
      "The final item uses aria-current=page and is not a link, even if an href is supplied.",
      "Links are native anchors by default, so they work in any framework. An item without an href is plain text.",
      "Place breadcrumbs directly below the page H1, not above it.",
    ],
    related: ["page-header", "tabs"],
  },
  button: {
    api: [
      {
        prop: "variant",
        type: '"default" | "brand" | "destructive" | "outline" | "secondary" | "ghost" | "link"',
        defaultValue: '"default"',
        description: "default is the Aback Blue action. brand is the deeper brand blue for brand calls to action. outline and ghost are for secondary actions.",
      },
      {
        prop: "size",
        type: '"xs" | "sm" | "default" | "lg" | "xl" | "icon" | "icon-sm" | "icon-xs" | "icon-lg"',
        defaultValue: '"default"',
        description: "Controls height, padding, and icon size. default is 36px like the other controls; xl is 48px, for a landing page.",
      },
      {
        prop: "asChild",
        type: "boolean",
        defaultValue: "false",
        description: "Renders the child element with button styles, typically a link.",
      },
      {
        prop: "type",
        type: '"button" | "submit" | "reset"',
        defaultValue: '"submit"',
        description: "The native default. Set button on anything inside a form that should not submit it.",
      },
      {
        prop: "loading",
        type: "boolean",
        defaultValue: "false",
        description:
          "The action is running. A spinner takes the place of the button's icon, aria-busy is set, and clicks and form submits are ignored until it is false again.",
      },
      {
        prop: "loadingText",
        type: "ReactNode",
        description: "Replaces the label while loading, such as Saving. Ignored with asChild, where the child owns its content.",
      },
      {
        prop: "disabled",
        type: "boolean",
        description: "Removes pointer events and reduces opacity. With asChild, where a link cannot be disabled, it sets aria-disabled and ignores clicks. Prefer explaining why when possible.",
      },
      {
        prop: "buttonVariants({ variant, size })",
        type: "function",
        description:
          "The class string on its own, for a link in a template that cannot use asChild, such as an anchor in an Astro page.",
      },
    ],
    accessibility: [
      "Renders a real button unless asChild is used, so Enter and Space both activate it.",
      "Icon-only sizes require an aria-label; the icon itself is hidden from assistive technology.",
      "Focus uses a two-pixel brand ring with an offset on both themes.",
      "Disabled buttons are removed from interaction but remain readable. Do not use disabled as a validation message.",
      "A loading button is not disabled. It keeps focus and uses aria-disabled, so a keyboard or screen reader user stays where they were while the work runs.",
      "aria-busy is not announced everywhere. Give loadingText for the pending state, and announce the result in a status message when the work finishes.",
    ],
    related: ["input", "field", "dialog"],
  },
  card: {
    api: [
      {
        prop: "CardTitle as",
        type: '"h2" | "h3" | "h4"',
        defaultValue: '"h3"',
        description: "Keeps the heading order correct without changing the visual style.",
      },
      {
        prop: "CardHeader / CardContent / CardFooter",
        type: "div",
        description: "Layout slots with 24px insets.",
      },
      {
        prop: "CardDescription",
        type: "p",
        description: "Muted text under the title.",
      },
      {
        prop: "CardAction",
        type: "div",
        description: "Inside CardHeader, sits at the end of the title row: a button, a badge, or a menu.",
      },
      {
        prop: "className",
        type: "string",
        description: "Layout adjustments only. Borders and shadow come from the system.",
      },
    ],
    accessibility: [
      "A card is a visual grouping, not a landmark. Do not add role region without a label.",
      "CardTitle renders a real heading. Choose the level that continues the page outline.",
      "Interactive cards should put the link on a real anchor inside the title, not on the whole div.",
      "Keep one clear action hierarchy per card; do not place two subtle ghost actions side by side.",
    ],
    related: ["badge", "alert", "table"],
  },
  checkbox: {
    api: [
      {
        prop: "checked / defaultChecked",
        type: "boolean | \"indeterminate\"",
        description: "Controlled or uncontrolled state.",
      },
      {
        prop: "onCheckedChange",
        type: "(checked: boolean | \"indeterminate\") => void",
        description: "Fires when the user toggles the control.",
      },
      {
        prop: "disabled",
        type: "boolean",
        description: "Prevents interaction and reduces opacity.",
      },
      {
        prop: "name / value / required",
        type: "string / string / boolean",
        description: "Native form integration through a hidden input managed by Radix.",
      },
    ],
    accessibility: [
      "Radix exposes role checkbox, aria-checked, and keyboard support. Space toggles the value.",
      "Associate a visible Label with htmlFor; clicking the label toggles the box.",
      "Indeterminate is announced as mixed and drawn as a dash, not a tick. Use it for a parent selection, not for a third user state.",
      "Focus is visible on the box itself, so the control must not be wrapped in an overflow-hidden label.",
      "On touch screens the target is larger than the 16px box.",
    ],
    keyboard: [
      { key: "Space", action: "Toggle the checkbox." },
      { key: "Tab", action: "Move focus into or out of the control." },
    ],
    related: ["switch", "label", "field"],
  },
  dialog: {
    api: [
      {
        prop: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Controlled or uncontrolled visibility.",
      },
      {
        prop: "modal",
        type: "boolean",
        defaultValue: "true",
        description: "Locks background interaction and traps focus while open.",
      },
      {
        prop: "DialogContent size",
        type: '"sm" | "default" | "lg" | "xl"',
        defaultValue: '"default"',
        description: "The widest the dialog gets: 384, 512, 672, or 896 pixels.",
      },
      {
        prop: "DialogContent showCloseButton / closeLabel",
        type: "boolean / string",
        defaultValue: 'true / "Close"',
        description: "Renders the top-right close control. Translate its name with closeLabel.",
      },
      {
        prop: "DialogHeader / DialogBody / DialogFooter",
        type: "component",
        description:
          "Put long content in DialogBody: it scrolls while the header and footer stay in view. Without a DialogBody the whole panel scrolls.",
      },
      {
        prop: "DialogTitle / DialogDescription",
        type: "component",
        description: "Title is required for the accessible name. Description supplies the accessible description.",
      },
      {
        prop: "DialogContent onCloseAutoFocus",
        type: "(event: Event) => void",
        description:
          "Runs as focus goes back to what opened the dialog. Call `event.preventDefault()` and focus something else to send it elsewhere.",
      },
    ],
    accessibility: [
      "Radix traps focus, hides the rest of the page from assistive technology with aria-hidden, locks page scroll, and closes on Escape.",
      "Closing returns focus to whatever opened the dialog, with or without a DialogTrigger. When a menu item opened it, focus goes to the menu's button.",
      "Always render DialogTitle. Hide it visually if the design has no title, but never omit the accessible name.",
      "The overlay click closes the dialog. Destructive flows should still require an explicit action in the footer.",
      "The close button is 32px with a visible focus ring and a screen-reader label.",
    ],
    keyboard: [
      { key: "Escape", action: "Close the dialog and return focus to what opened it." },
      { key: "Tab / Shift+Tab", action: "Cycle focus inside the dialog." },
      { key: "Enter", action: "Activate the focused control." },
    ],
    related: ["dropdown-menu", "tooltip", "tabs"],
    note: "A form inside a dialog does not submit a form the dialog was rendered in.",
  },
  "dropdown-menu": {
    api: [
      {
        prop: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        description: "Controlled or uncontrolled visibility.",
      },
      {
        prop: "DropdownMenuContent align / sideOffset",
        type: '"start" | "center" | "end" / number',
        defaultValue: '"center" / 4',
        description: "Placement relative to the trigger.",
      },
      {
        prop: "DropdownMenuItem onSelect",
        type: "(event: Event) => void",
        description: "Runs the action and closes the menu. Call `event.preventDefault()` to keep it open.",
      },
      {
        prop: "DropdownMenuItem variant",
        type: '"default" | "destructive"',
        defaultValue: '"default"',
        description: "destructive colours the item as danger. Add the separator before it yourself.",
      },
      {
        prop: "DropdownMenuItem inset / DropdownMenuLabel inset / DropdownMenuSubTrigger inset",
        type: "boolean",
        description: "Indents the text to line up with checkbox and radio items.",
      },
      {
        prop: "DropdownMenuCheckboxItem / DropdownMenuRadioItem",
        type: "component",
        description:
          "Stateful items with an indicator. Use checked and onCheckedChange on a checkbox item. Put radio items in a DropdownMenuRadioGroup with value and onValueChange.",
      },
      {
        prop: "DropdownMenuLabel",
        type: "component",
        description: "A small muted heading for the items under it. It is plain text: it takes no focus and does not name a group.",
      },
      {
        prop: "DropdownMenuSub / DropdownMenuSubTrigger / DropdownMenuSubContent",
        type: "component",
        description: "A submenu and the item that opens it.",
      },
      {
        prop: "DropdownMenuShortcut",
        type: "component",
        description: "A keyboard hint at the end of an item. It does not register the shortcut.",
      },
    ],
    accessibility: [
      "Uses menu semantics, not a listbox or navigation. Use it for actions, not for page links.",
      "The highlighted item has a filled row. When the keyboard moved the highlight, a bar in the focus colour marks it as well.",
      "Keep a destructive action behind a separator and a clear verb. Never make it the default item.",
      "The trigger must have an accessible name; icon-only triggers need an aria-label.",
    ],
    keyboard: [
      { key: "Enter / Space / ArrowDown", action: "Open the menu and focus the first item." },
      { key: "ArrowUp / ArrowDown", action: "Move focus between items." },
      { key: "ArrowRight / ArrowLeft", action: "Open a submenu, or close it and go back." },
      { key: "Home / End", action: "Jump to the first or last item." },
      { key: "A to Z", action: "Jump to the next item that starts with the typed characters." },
      { key: "Enter / Space", action: "Run the focused item and close the menu." },
      { key: "Escape", action: "Close the menu and return focus to the trigger." },
    ],
    related: ["dialog", "button", "tooltip"],
  },
  "empty-state": {
    api: [
      {
        prop: "title",
        type: "ReactNode",
        description: "Short statement of the empty condition.",
      },
      {
        prop: "description",
        type: "ReactNode",
        description: "What will appear and the first step to create it.",
      },
      {
        prop: "icon",
        type: "ReactNode",
        description: "Optional decorative icon. Defaults to an inbox. Give your own icon aria-hidden.",
      },
      {
        prop: "action",
        type: "ReactNode",
        description: "The primary next step, usually a Button or link.",
      },
    ],
    accessibility: [
      "The title is a paragraph so it cannot break the page heading order. The surrounding section owns the heading.",
      "The icon is decorative. Do not put meaning in it only.",
      "The action should be the same action named in the description.",
      "Announce a newly emptied list with a status message in addition to rendering the empty state.",
    ],
    related: ["skeleton", "alert", "button"],
  },
  field: {
    api: [
      {
        prop: "label",
        type: "ReactNode",
        description: "Visible label text. Required.",
      },
      {
        prop: "children",
        type: "ReactNode | (control) => ReactNode",
        description:
          "The control. A single element is wired for you: Field sets its id, aria-labelledby, aria-describedby, aria-invalid, and aria-required. Pass a function when the control is wrapped, such as an input inside an InputGroup, and spread the argument onto the control.",
      },
      {
        prop: "description",
        type: "ReactNode",
        description: "A hint under the control, linked to it with aria-describedby.",
      },
      {
        prop: "error",
        type: "ReactNode",
        description: "An error under the control with role alert. It also marks the control aria-invalid.",
      },
      {
        prop: "required",
        type: "boolean",
        description:
          "Adds a decorative asterisk and aria-required. Also set required on the control when the browser should block the submit.",
      },
      {
        prop: "orientation",
        type: '"vertical" | "horizontal"',
        defaultValue: '"vertical"',
        description: "horizontal puts the control beside its label, for a checkbox or a switch with a hint.",
      },
      {
        prop: "controlPosition",
        type: '"start" | "end"',
        defaultValue: '"start"',
        description:
          "In a horizontal field, end puts the control on the right, for a row of settings switches. A vertical field ignores it.",
      },
      {
        prop: "action",
        type: "ReactNode",
        description: "Sits at the end of the label row: a copy button, a counter, or a Forgot password link.",
      },
      {
        prop: "htmlFor",
        type: "string",
        description:
          "Optional. Field uses the control's own id, or generates one. Pass htmlFor only to label a control Field cannot reach; a child with a different id is then left untouched.",
      },
    ],
    accessibility: [
      "The label is a real label element tied to the control's id, so clicking it focuses the input or toggles the checkbox.",
      "The control also gets aria-labelledby, so the label names controls a label element cannot: a Radio Group, a Slider, or a Dropzone. A control with its own aria-label keeps that name.",
      "The hint and the error are linked with aria-describedby, so both are read when the control takes focus. Ids the control already lists are kept.",
      "An error sets aria-invalid on the control and is announced when it appears. Anything the control sets itself wins over what Field would add.",
      "Field wires one control. For a wrapped control use the function form, and for several separate controls use a fieldset with a legend.",
      "Use a visible label. A placeholder is an example, not a label.",
    ],
    related: ["input", "textarea", "select"],
    note:
      "Earlier versions needed the id, aria-describedby, and aria-invalid written by hand. That still works: when htmlFor matches the control's id, Field only fills in what is missing.",
  },
  input: {
    api: [
      {
        prop: "type",
        type: '"text" | "email" | "password" | "number" | ...',
        defaultValue: '"text"',
        description: "Native input type. Use number with inputMode for numeric keyboard hints.",
      },
      {
        prop: "size",
        type: '"sm" | "default" | "lg" | number',
        defaultValue: '"default"',
        description: "Height: 32, 36, or 40 pixels. A number is the native size attribute.",
      },
      {
        prop: "aria-invalid",
        type: "boolean | \"true\" | \"false\"",
        description: "Turns the border destructive and pairs with a Field error.",
      },
      {
        prop: "disabled",
        type: "boolean",
        description: "Prevents interaction and reduces opacity.",
      },
      {
        prop: "className",
        type: "string",
        description: "Layout adjustments only. Set the height with size.",
      },
    ],
    accessibility: [
      "Always pair with a visible Label or Field. Placeholders disappear and are not a substitute.",
      "Error text must be associated through aria-describedby and the control marked aria-invalid.",
      "The control keeps native autofill, form submission, and mobile keyboard behavior.",
      "On touch screens the text is 16px, so iOS does not zoom the page when the field takes focus.",
      "Do not use opacity on entered text or value text.",
    ],
    related: ["field", "label", "textarea"],
  },
  kbd: {
    api: [
      {
        prop: "children",
        type: "ReactNode",
        description: "The key label, such as Ctrl, K, or Esc.",
      },
      {
        prop: "className",
        type: "string",
        description: "Layout adjustments only.",
      },
    ],
    accessibility: [
      "Renders a real kbd element so assistive technology can identify it.",
      "Always state what the shortcut does in adjacent visible text.",
      "Do not rely on the keycap alone to communicate an action.",
      "Mark decorative keycaps aria-hidden when they only repeat visible text.",
    ],
    related: ["tooltip", "button"],
  },
  label: {
    api: [
      {
        prop: "htmlFor",
        type: "string",
        description: "The control id. Required unless the control is nested inside the label.",
      },
      {
        prop: "className",
        type: "string",
        description: "For example font-normal when the label is a checkbox row.",
      },
    ],
    accessibility: [
      "Renders a native label. Clicking it focuses or toggles the associated control.",
      "Do not use a label as a heading. Use a real heading for structure.",
      "Peer-disabled styling applies when the control is disabled, but the label remains readable.",
      "Keep labels visible; do not replace them with placeholder text.",
    ],
    related: ["input", "field", "checkbox"],
  },
  "page-header": {
    api: [
      {
        prop: "title",
        type: "ReactNode",
        description: "Rendered as the page's single h1. Required.",
      },
      {
        prop: "description",
        type: "ReactNode",
        description: "One or two sentences that state the outcome of the page.",
      },
      {
        prop: "eyebrow",
        type: "ReactNode",
        description: "Optional uppercase context label above the title.",
      },
      {
        prop: "actions",
        type: "ReactNode",
        description: "Primary and secondary actions for the page.",
      },
      {
        prop: "actionsPlacement",
        type: '"below" | "end"',
        defaultValue: '"below"',
        description: "end puts the actions beside the title from 640px. On a phone they always go below.",
      },
      {
        prop: "size",
        type: '"sm" | "default" | "lg"',
        defaultValue: '"default"',
        description: "Title and description scale: sm for an app page, default for a document, lg for a landing page.",
      },
      {
        prop: "as",
        type: '"h1" | "h2" | "h3"',
        defaultValue: '"h1"',
        description:
          "Heading element for the title. Use the default on a page, or h2 in a section or preview that already has a page heading.",
      },
    ],
    accessibility: [
      "Renders one heading at the level you choose. A page should contain exactly one h1.",
      "Breadcrumbs belong below the header, not inside it.",
      "Actions come after the text in source order wherever they are placed, which is also the keyboard order.",
      "Keep the description factual and under roughly three lines at desktop width.",
    ],
    related: ["breadcrumbs", "card", "empty-state"],
  },
  select: {
    api: [
      {
        prop: "defaultValue / value / onChange",
        type: "native select props",
        description: "Controlled or uncontrolled native selection.",
      },
      {
        prop: "size",
        type: '"sm" | "default" | number',
        defaultValue: '"default"',
        description: "Height: 32 or 36 pixels. A number is the native size attribute.",
      },
      {
        prop: "disabled",
        type: "boolean",
        description: "Prevents interaction and reduces opacity.",
      },
      {
        prop: "aria-invalid",
        type: "boolean | \"true\" | \"false\"",
        description: "Styles the border as destructive and pairs with a Field error.",
      },
      {
        prop: "containerClassName / className",
        type: "string / string",
        description:
          "Classes for the frame, and for the select inside it. Set the width on the frame, such as w-40; it fills its container by default.",
      },
    ],
    accessibility: [
      "Renders a real select, so screen readers, mobile pickers, and keyboard behavior are native.",
      "Always use a visible label. An unlabeled select is not fixed by a placeholder option.",
      "Use optgroup for long lists and keep option labels short and unambiguous.",
      "A native select is not a combobox. If you need search, use Combobox. If the options need icons or the product's own look, use Listbox.",
    ],
    keyboard: [
      { key: "Space", action: "Open the native picker." },
      { key: "ArrowUp / ArrowDown", action: "Change the selected option. On macOS they open the picker first." },
      { key: "Escape", action: "Close the picker without changing the value." },
    ],
    related: ["field", "label", "input"],
  },
  separator: {
    api: [
      {
        prop: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: "Direction of the rule.",
      },
      {
        prop: "decorative",
        type: "boolean",
        defaultValue: "true",
        description: "Removes the separator from the accessibility tree when it is purely visual.",
      },
      {
        prop: "className",
        type: "string",
        description: "Spacing adjustments only.",
      },
    ],
    accessibility: [
      "With decorative set to false, Radix exposes role separator, and aria-orientation when it is vertical.",
      "Use the separator token for page chrome and the hairline for content dividers.",
      "Never draw two adjacent one-pixel rules; use divide-y lists instead.",
      "A separator is not a spacing utility. Use gap or padding for rhythm.",
    ],
    related: ["card", "table", "tabs"],
  },
  skeleton: {
    api: [
      {
        prop: "className",
        type: "string",
        description: "Set the size and shape to match the content that will replace it.",
      },
      {
        prop: "aria-hidden",
        type: "boolean",
        defaultValue: "true",
        description: "The placeholder is hidden from assistive technology.",
      },
    ],
    accessibility: [
      "Skeletons are decorative. Announce loading on the parent with aria-busy and a status message.",
      "Reserve the final layout size so content does not jump when it arrives.",
      "Do not leave a skeleton on screen indefinitely; show an error or empty state when loading ends.",
      "Pair pulse animation with reduced-motion handling, which the theme applies globally.",
    ],
    related: ["spinner", "empty-state", "card"],
  },
  spinner: {
    api: [
      {
        prop: "size",
        type: '"sm" | "md" | "lg"',
        defaultValue: '"md"',
        description: "16, 20, or 24 pixel indicator.",
      },
      {
        prop: "label",
        type: "string",
        defaultValue: '"Loading"',
        description: "Screen-reader text. Make it specific: Saving, Deploying, Loading invoices.",
      },
      {
        prop: "decorative",
        type: "boolean",
        defaultValue: "false",
        description:
          "Hides the spinner from assistive technology. Use it when the text beside it already says what is happening, so it is not announced twice.",
      },
      {
        prop: "className",
        type: "string",
        description: "Color and layout adjustments, for example text-primary-foreground in a button.",
      },
    ],
    accessibility: [
      "Renders role status with a visually hidden label, so the loading state is announced, unless it is decorative.",
      "Use a specific label. Generic Loading gives no useful context.",
      "In a button, use the Button's own loading prop. It shows a spinner, sets aria-busy, and keeps focus.",
      "Do not animate indefinitely after a failure; replace the spinner with a message.",
    ],
    related: ["skeleton", "button", "alert"],
  },
  switch: {
    api: [
      {
        prop: "checked / defaultChecked",
        type: "boolean",
        description: "Controlled or uncontrolled on state.",
      },
      {
        prop: "onCheckedChange",
        type: "(checked: boolean) => void",
        description: "Fires when the user toggles the control.",
      },
      {
        prop: "disabled",
        type: "boolean",
        description: "Prevents interaction and reduces opacity.",
      },
      {
        prop: "name / value / required",
        type: "string / string / boolean",
        description: "Native form integration through a hidden input managed by Radix.",
      },
    ],
    accessibility: [
      "Radix exposes role switch and aria-checked, and Space or Enter toggles it.",
      "Use a switch for a setting that takes effect immediately, not for a form choice that needs saving.",
      "Pair with a visible Label and, where useful, a description of the effect.",
      "The state is conveyed by thumb position and aria-checked, not by color alone.",
    ],
    keyboard: [
      { key: "Enter / Space", action: "Toggle the switch." },
      { key: "Tab", action: "Move focus into or out of the control." },
    ],
    related: ["checkbox", "label", "field"],
  },
  table: {
    api: [
      {
        prop: "TableCaption",
        type: "component",
        description: "A visible caption that also names the table for assistive technology.",
      },
      {
        prop: "TableHead numeric / TableCell numeric",
        type: "boolean",
        defaultValue: "false",
        description: "Right-aligns a column of numbers, with digits of equal width in the cells. Set it on the header and its cells.",
      },
      {
        prop: "TableHead scope",
        type: '"col" | "row"',
        defaultValue: '"col"',
        description: "Set to row for a table whose first cell in each row is a header.",
      },
      {
        prop: "containerProps",
        type: "React.ComponentProps<'div'>",
        description:
          "Props for the scroll container. Its aria-label names the region while the table scrolls; it does not name the table.",
      },
      {
        prop: "className",
        type: "string",
        description: "Column width and alignment adjustments.",
      },
    ],
    accessibility: [
      "Use a caption or a nearby heading to name the table. A table without a name is hard to navigate.",
      "Keep header cells in thead and set scope row when the first column identifies each row.",
      "While the table is wider than its container, the container is a Tab stop and a named region, so the hidden columns can be reached without a pointer. When everything fits it is neither.",
      "The region takes its name from containerProps, then the table's own aria-label or aria-labelledby, then its caption, then its first three column headers.",
      "Do not use table layout for page structure. Use CSS grid or flex instead.",
      "Set numeric on number cells and their header, so a column of numbers can be compared.",
    ],
    keyboard: [
      { key: "Tab", action: "Focus the table's container while it scrolls." },
      { key: "ArrowLeft / ArrowRight", action: "Scroll the focused container." },
    ],
    related: ["badge", "card", "empty-state"],
  },
  tabs: {
    api: [
      {
        prop: "defaultValue / value / onValueChange",
        type: "string / string / (value: string) => void",
        description: "Controlled or uncontrolled selected tab.",
      },
      {
        prop: "orientation",
        type: '"horizontal" | "vertical"',
        defaultValue: '"horizontal"',
        description: "Arrow-key direction, and the aria-orientation of the list. It does not change the layout.",
      },
      {
        prop: "TabsTrigger value",
        type: "string",
        description: "Matches the corresponding TabsContent value. Required.",
      },
      {
        prop: "TabsTrigger disabled",
        type: "boolean",
        description: "The tab cannot be selected, and the arrow keys skip it.",
      },
      {
        prop: "activationMode",
        type: '"automatic" | "manual"',
        defaultValue: '"automatic"',
        description: "manual selects a tab on Enter or Space instead of on focus, for panels that are slow to load.",
      },
    ],
    accessibility: [
      "Radix manages tablist, tab, and tabpanel roles, aria-selected, and aria-controls.",
      "The list is a single tab stop. Arrow keys move between tabs, Home and End jump to the ends, and activation follows focus unless activationMode is manual.",
      "Give the tab list an accessible name with aria-label so it is distinguishable from other tab groups.",
      "Only the selected panel's content is rendered, so do not hide essential page content behind a tab.",
    ],
    keyboard: [
      { key: "ArrowLeft / ArrowRight", action: "Move between horizontal tabs." },
      { key: "ArrowUp / ArrowDown", action: "Move between vertical tabs." },
      { key: "Home / End", action: "Move to the first or last tab." },
    ],
    related: ["accordion", "card", "dialog"],
  },
  textarea: {
    api: [
      {
        prop: "rows",
        type: "number",
        description: "Initial visible height. The control still resizes vertically.",
      },
      {
        prop: "aria-invalid",
        type: "boolean | \"true\" | \"false\"",
        description: "Turns the border destructive and pairs with a Field error.",
      },
      {
        prop: "disabled",
        type: "boolean",
        description: "Prevents interaction and reduces opacity.",
      },
      {
        prop: "className",
        type: "string",
        description: "Width and minimum height adjustments.",
      },
    ],
    accessibility: [
      "Pair with a visible Label or Field, and associate descriptions and errors with aria-describedby.",
      "The control resizes vertically only, so horizontal layout is never broken.",
      "On touch screens the text is 16px, so iOS does not zoom the page when the field takes focus.",
      "Use font-mono only when the content is code or data, not for ordinary prose.",
      "Set a sensible maxLength and show a remaining character count when the limit matters.",
    ],
    related: ["input", "field", "label"],
  },
  tooltip: {
    api: [
      {
        prop: "delayDuration",
        type: "number",
        defaultValue: "200",
        description:
          "Milliseconds of hover before the tooltip appears. Inside a TooltipProvider the default is the provider's delay. Keyboard focus shows it at once.",
      },
      {
        prop: "TooltipProvider delayDuration / skipDelayDuration",
        type: "number / number",
        defaultValue: "200 / 300",
        description:
          "Optional. Put one near the root of the app to share a delay between every tooltip. After one closes, the next opens without a delay for skipDelayDuration milliseconds, for moving along a toolbar.",
      },
      {
        prop: "TooltipTrigger asChild",
        type: "boolean",
        defaultValue: "false",
        description: "Puts the tooltip on your own button or link. The trigger is a button otherwise.",
      },
      {
        prop: "TooltipContent",
        type: "component",
        description: "The short label. It renders in a portal, so a container that hides overflow does not clip it.",
      },
      {
        prop: "TooltipContent side / align / sideOffset",
        type: '"top" | "right" | "bottom" | "left" / "start" | "center" | "end" / number',
        defaultValue: '"top" / "center" / 6',
        description: "Position relative to the trigger.",
      },
    ],
    accessibility: [
      "The tooltip is supplementary. The trigger still needs its own accessible name; the tooltip is its description while it shows.",
      "Focus or hover reveals it, and Escape dismisses it without moving focus.",
      "Touch does not open it. Never put interactive content or essential instructions in a tooltip.",
      "Keep the label short and match the visible action verb.",
    ],
    keyboard: [
      { key: "Tab", action: "Focus the trigger and reveal the tooltip." },
      { key: "Escape", action: "Dismiss the tooltip while focus stays on the trigger." },
    ],
    related: ["button", "dialog", "dropdown-menu"],
  },
  toast: {
    note: "Mount `<Toaster />` once in the root layout, not on each page, then import `toast` from the same module anywhere, including plain event handlers.",
    api: [
      {
        prop: "theme",
        type: '"light" | "dark" | "system"',
        defaultValue: '"system"',
        description:
          "Pass the app's resolved theme when the theme is a class rather than the OS preference.",
      },
      {
        prop: "position",
        type: '"top-right" | "top-left" | "bottom-right" | "bottom-left" | "top-center" | "bottom-center"',
        defaultValue: '"top-right"',
        description:
          "Where the stack appears. Top right keeps it clear of the content being read.",
      },
      {
        prop: "closeButton / richColors",
        type: "boolean / boolean",
        defaultValue: "true / true",
        description: "The close control and status tinting.",
      },
      {
        prop: "offset / mobileOffset",
        type: "number | string | { top?, right?, bottom?, left? }",
        defaultValue: "24 / 16",
        description:
          "The gap from the viewport edge in pixels. mobileOffset applies up to 600px wide. Raise top to clear a sticky header.",
      },
      {
        prop: "duration / visibleToasts",
        type: "number / number",
        defaultValue: "4000 / 3",
        description: "Milliseconds each toast stays, and how many the stack shows at once.",
      },
      {
        prop: "toastOptions / className",
        type: "object / string",
        description: "Defaults for every toast, such as classNames for its parts, and classes for the stack.",
      },
      {
        prop: "toast(message, options)",
        type: "(message: ReactNode, options?: ToastOptions) => string | number",
        description:
          "Shows a neutral toast and returns its id. Options include description, action, cancel, duration, and id.",
      },
      {
        prop: "toast.success / error / warning / info",
        type: "same signature as toast",
        description:
          "Status variants. They use the same soft/strong token pairs as Alert, in both themes.",
      },
      {
        prop: "toast.dismiss(id?)",
        type: "(id?: string | number) => void",
        description:
          "Dismisses one toast, or every toast when no id is given. Use it before a navigation that would otherwise leave a stale message.",
      },
      {
        prop: "toast(message, { action })",
        type: "{ label: ReactNode; onClick: (event) => void }",
        description:
          "A single reversible action, such as Undo. The toast closes after it runs, unless onClick calls `event.preventDefault()`.",
      },
    ],
    accessibility: [
      "Toasts are announced through a polite live region. Do not use one for a validation error: put the message next to the field so it is read in context and remains on screen.",
      "The toast, its close button, and its action are Tab stops, and the buttons are real buttons.",
      "Never make a toast the only way to reach essential information or the only confirmation that data was saved. Pair it with a persistent state on the page.",
      "Use `duration: Infinity` when the message contains an action the person may need time to consider, and let them dismiss it explicitly. Hovering the stack, or opening it with Alt + T, stops the timer.",
      "Emit one toast per outcome. Repeating the same message on every render creates a stream of announcements.",
      "The status colour is never the only signal: every status variant also has an icon. Write a title that names the outcome.",
      "Motion is suppressed when the visitor requests reduced motion.",
    ],
    keyboard: [
      { key: "Alt + T", action: "Expand the stack and move focus to it (sonner's default hotkey)." },
      { key: "Tab", action: "Move through the toasts and their action and close buttons." },
      { key: "Enter / Space", action: "Press the focused button." },
      { key: "Escape", action: "Collapse the expanded stack. It does not dismiss a toast; the close button does." },
    ],
    related: ["alert", "button", "field"],
  },
  "copy-button": {
    api: [
      { prop: "value", type: "string", description: "The exact text written to the clipboard. An empty string disables the button. Required." },
      { prop: "label / copiedLabel / errorLabel", type: "string", defaultValue: '"Copy" / "Copied" / "Copy failed"', description: "Accessible name in each state, and the visible text when showLabel is on. Localize all three." },
      { prop: "showLabel", type: "boolean", defaultValue: "false", description: "Shows the label next to the icon. Icon-only buttons keep the label as their accessible name and title." },
      { prop: "timeout", type: "number", defaultValue: "2000", description: "Milliseconds before the copied or error state returns to idle." },
      { prop: "onCopy / onCopyError", type: "(value: string) => void / (error: unknown) => void", description: "Called after a successful write, or when the write fails." },
      { prop: "variant / size", type: "Button variant / size", defaultValue: '"ghost" / "icon-sm" or "sm"', description: "Any Button variant and size. The default size follows showLabel." },
      { prop: "copyToClipboard(value)", type: "(value: string) => Promise<void>", description: "The exported helper the button uses, for copying from your own controls. It falls back to an older method where the Clipboard API is missing, and rejects when the write fails." },
    ],
    accessibility: [
      "It is a real button with an accessible name in every state, and a polite live region announces copiedLabel or errorLabel.",
      "A refused write shows and announces an error state instead of claiming success.",
      "The confirmation stays next to the control. There is no toast that disappears before it can be read.",
      "Icons are decorative. The check and cross also change the label, so colour never carries the result alone.",
    ],
    keyboard: [
      { key: "Enter / Space", action: "Copy the value." },
    ],
    related: ["code-block", "button", "input-group"],
  },
  "input-group": {
    api: [
      { prop: "InputGroup", type: "div", description: "The 36px frame. It owns the border, which turns blue on focus, and the invalid and disabled styling of the control inside it." },
      { prop: "InputGroupInput", type: "input", description: "The control. Every native input prop passes through, including id, aria-invalid, and aria-describedby." },
      { prop: "InputGroupAddon align", type: '"start" | "end"', defaultValue: '"start"', description: "Which side the addon sits on. End addons are ordered after the control." },
      { prop: "InputGroupAddon variant", type: '"text" | "inline"', defaultValue: '"text"', description: "text is a boxed segment for units and prefixes. inline sits inside the field for an icon or a compact button." },
    ],
    accessibility: [
      "Label the InputGroupInput, not the group. In a Field, pass a function as the child and spread its argument onto the input.",
      "When an addon carries meaning, such as a unit or currency, give it an id and add it to the input's aria-describedby so it is announced.",
      "Pressing a non-interactive addon focuses the input, the way a native label does. Buttons and links inside an addon keep their own behavior.",
      "An icon-only button in an addon needs an aria-label, such as Clear search.",
    ],
    related: ["input", "field", "button"],
  },
  dropzone: {
    api: [
      { prop: "onFilesAccepted", type: "(files: File[]) => void", description: "Called with files that passed the type, size, and count checks. Required." },
      { prop: "onFilesRejected", type: "(rejections: { file, reason }[]) => void", description: 'Called with each refused file and a reason of "type", "size", or "count", so the page can explain it.' },
      { prop: "accept", type: "string", description: 'Native accept syntax: ".pdf", "image/png", "image/*". It filters the picker and is also enforced for dropped files.' },
      { prop: "multiple / maxFiles", type: "boolean / number", defaultValue: "false / 1 or unlimited", description: "Allow several files, and cap how many one selection may add." },
      { prop: "maxSize", type: "number", description: "Largest accepted file in bytes." },
      { prop: "label / description / hint", type: "ReactNode", defaultValue: '"Drop a file here" / "or click to browse"', description: "The label is the input's accessible name; the description and hint are its description." },
      { prop: "paste", type: "boolean", defaultValue: "false", description: "Also takes files pasted anywhere on the page, such as a screenshot. A paste into a text field is left alone. Use it on one dropzone per page." },
      { prop: "icon / disabled", type: "ReactNode / boolean", defaultValue: "Upload icon / false", description: "Replace the upload glyph, or disable the area." },
      { prop: "inputProps", type: "input props", description: "Props for the file input, such as name. With a name, the accepted files stay in the input, dropped ones included, and submit with a native form. Each selection replaces the last." },
      { prop: "id / aria-labelledby / aria-describedby / aria-invalid / aria-required", type: "string / string / string / boolean / boolean", description: "These go to the file input, which is the control. Field sets them for you when Dropzone is its child." },
      { prop: "fileMatchesAccept / formatFileSize", type: "helpers", description: "The exported accept check and a 1024-based size formatter for file rows." },
    ],
    accessibility: [
      "A real file input sits under the area, visually hidden but focusable. Tab reaches it, Enter or Space opens the picker, and the frame shows the focus ring.",
      "The visible label names the input and the hint describes it, so the accepted formats are announced before choosing. In a Field, the name is the Field's label followed by this one.",
      "Dropping is a convenience, not the only path: the picker always works.",
      "Announce results yourself. The example writes accepted and rejected outcomes to a role=status line instead of relying on colour.",
    ],
    keyboard: [
      { key: "Tab", action: "Focus the file input." },
      { key: "Enter / Space", action: "Open the system file picker." },
      { key: "⌘V / Ctrl+V", action: "With paste on, takes files from the clipboard unless focus is in a text field." },
    ],
    related: ["button", "progress", "alert"],
  },
  rating: {
    api: [
      { prop: "value / defaultValue / onValueChange", type: "number / number / (value: number) => void", description: "Controlled or uncontrolled rating. 0 means no rating. Resetting the form puts defaultValue back." },
      { prop: "max", type: "number", defaultValue: "5", description: "Number of stars." },
      { prop: "name", type: "string", description: "Form field name. The checked radio submits its value with a native form." },
      { prop: "readOnly", type: "boolean", defaultValue: "false", description: "Displays a value instead of collecting one. Fractions such as 4.5 render as partial stars inside one image with a text alternative." },
      { prop: "clearable", type: "boolean", defaultValue: "false", description: "A second press on the selected star clears the rating." },
      { prop: "size / disabled", type: '"sm" | "default" | "lg" / boolean', defaultValue: '"default" / false', description: "Star size and a disabled state." },
      { prop: "getItemLabel / getValueLabel", type: "(value, max) => string", defaultValue: '"3 stars" / "Rated 4.5 out of 5"', description: "Accessible names for each option and for the read-only image. Use them to localize." },
    ],
    accessibility: [
      "An interactive rating is a native radio group, so screen readers announce \"3 stars, radio button, 3 of 5\" and form submission works without scripts.",
      "Name the group with aria-label or aria-labelledby pointing at a visible question.",
      "The filled star uses the warning token, which meets non-text contrast. The selected value is also a checked radio, not only a colour.",
      "Read-only ratings are one image with a sentence alternative, not five announced icons.",
    ],
    keyboard: [
      { key: "Tab", action: "Enter or leave the rating." },
      { key: "ArrowRight / ArrowDown", action: "Select one more star, as in any native radio group." },
      { key: "ArrowLeft / ArrowUp", action: "Select one fewer star." },
      { key: "Space", action: "Select the focused star, or clear it when clearable." },
    ],
    related: ["radio-group", "field", "toggle-group"],
  },
  stat: {
    api: [
      { prop: "label / value", type: "ReactNode", description: "The term and the formatted number. Format the value before passing it, with Intl.NumberFormat for locales. Required." },
      { prop: "unit / hint", type: "ReactNode", description: "A muted unit after the value and a sub-line under it." },
      { prop: "icon / badge", type: "ReactNode", description: "A decorative 16px icon in a brand chip, and a badge after the label." },
      { prop: "tone / emphasis", type: '"neutral" | "success" | "warning" | "danger" | "info" / boolean', defaultValue: '"neutral" / false', description: "Colours the value, and with emphasis tints the tile. Always pair a tone with words." },
      { prop: "trend", type: '{ direction: "up" | "down" | "flat"; label: string; tone? }', description: "A change with an arrow. The label must carry the change on its own, such as \"+8 vs last week\". Up is success and down is danger unless you set tone, for metrics where lower is better." },
      { prop: "size", type: '"sm" | "default" | "lg"', defaultValue: '"default"', description: "Value size: a compact result tile, a KPI tile, or a headline number." },
      { prop: "StatGrid columns / joined", type: "2 | 3 | 4 / boolean", defaultValue: "3 / false", description: "Responsive columns that start at one on phones. joined drops the gap so neighbouring stats share one 1px border." },
    ],
    accessibility: [
      "The label and value are a dt and dd pair, so the value is announced with its label rather than as a stray number.",
      "The value is not a live region. A ticking counter does not interrupt a screen reader; announce important changes separately.",
      "Trend direction is shown by an arrow and stated in the trend label. Colour is supplementary.",
      "Icons are decorative and hidden from assistive technology.",
    ],
    related: ["description-list", "card", "badge"],
  },
  "description-list": {
    api: [
      { prop: "DescriptionList bordered", type: "boolean", defaultValue: "true", description: "Draws the outer border. Turn it off inside a card that already has one." },
      { prop: "DescriptionListItem emphasis", type: "boolean", defaultValue: "false", description: "A bold row with a heavier rule, for a total." },
      { prop: "DescriptionListTerm mono", type: "boolean", defaultValue: "false", description: "Monospace terms for header names and other technical keys." },
      { prop: "DescriptionListDetails tone", type: '"neutral" | "success" | "warning" | "danger" | "info"', defaultValue: '"neutral"', description: "Colours a value, such as a discount. Keep a sign or a word with it." },
    ],
    accessibility: [
      "It renders dl, dt, and dd, so assistive technology pairs every term with its value.",
      "Rows wrap on narrow screens instead of truncating, so long values such as header contents stay readable.",
      "Name a standalone list with aria-label when nearby text does not already describe it.",
      "Tone is supplementary. A discount reads as -$29.00, not as a green number alone.",
    ],
    related: ["stat", "table", "card"],
  },
  "relative-time": {
    api: [
      { prop: "date", type: "Date | string | number", description: "The moment to describe: a Date, an ISO string, or a timestamp. Invalid dates render nothing. Required." },
      { prop: "locale", type: "string", description: "BCP 47 locale for Intl. The phrase defaults to the browser's language; the exact date is written in en-US unless you set this." },
      { prop: "refreshInterval", type: "number", defaultValue: "60000", description: "How often the phrase updates. Components with the same interval share one timer; 0 renders once." },
      { prop: "absoluteFormat", type: "Intl.DateTimeFormatOptions", defaultValue: "Date, time, and zone", description: "The format of the server render and of the hover title. The server writes UTC; the title uses the visitor's own zone once the page is running." },
      { prop: "formatRelativeTime(date, now, locale)", type: "function", description: "The exported formatter, for places where you need the phrase as a string. Under 45 seconds reads as now." },
      { prop: "LocalTime date / locale", type: "Date | string | number / string", description: "A date and time in the visitor's own zone and language, instead of a phrase. locale defaults to the browser's language. Invalid dates render nothing." },
      { prop: "LocalTime format", type: "Intl.DateTimeFormatOptions", defaultValue: "Date and time", description: "Any Intl options. The default reads Nov 12, 2026, 3:04 PM." },
      { prop: "useHydrated()", type: "() => boolean", description: "The exported hook behind LocalTime: false during the server render and hydration, true from then on. Use it for anything only the browser knows." },
    ],
    accessibility: [
      "It renders a time element with a machine-readable dateTime, and the exact date is the title.",
      "The server and the first client render show the absolute date, so cached pages hydrate without a mismatch.",
      "LocalTime starts as UTC and says so, then changes to the visitor's time, with the zone in its title.",
      "The phrase updates silently. It is not a live region, so a feed of timestamps does not chatter.",
      "Counts are truncated, never rounded up: 2 hours 50 minutes is \"2 hours ago\".",
    ],
    related: ["badge", "table", "description-list"],
  },
  steps: {
    api: [
      { prop: "Steps orientation", type: '"vertical" | "horizontal"', defaultValue: '"vertical"', description: "Vertical for onboarding and checklists. Horizontal for how-it-works rows; it stacks on phones." },
      { prop: "Step title / description", type: "ReactNode", description: "The step name and a sentence about it. Required title." },
      { prop: "Step status", type: '"complete" | "current" | "upcoming"', defaultValue: '"upcoming"', description: "Complete shows a check, current is highlighted and marked aria-current=step." },
      { prop: "Step statusLabel", type: "string", description: "Replaces the screen-reader status prefix, such as \"Completed\", for localization." },
      { prop: "Step children", type: "ReactNode", description: "Extra content under the description, such as the action for the current step." },
    ],
    accessibility: [
      "Steps is an ordered list, so the count and each position are announced.",
      "Each step starts with a visually hidden status: Completed, Current step, or Not started. Status is never colour alone.",
      "The current step carries aria-current=step.",
      "Step numbers come from a CSS counter and markers are decorative, so numbers are not read twice.",
    ],
    related: ["progress", "card", "button"],
  },
  "code-block": {
    api: [
      { prop: "code", type: "string", description: "The exact source. It is rendered as text and is what the copy button writes. Required." },
      { prop: "language / filename", type: "string", description: "Shown in the caption bar. The filename also names the code while it scrolls, which is Code sample without one." },
      { prop: "copyable / copyLabel", type: "boolean / string", defaultValue: 'true / "Copy code"', description: "Show the copy button and set its accessible name." },
      { prop: "showLineNumbers", type: "boolean", defaultValue: "false", description: "Numbers lines with a CSS counter. Numbers are never selected or copied." },
      { prop: "maxHeight", type: "number | string", description: "Caps the height and scrolls, for long files." },
    ],
    accessibility: [
      "While the code is too long to fit, it is a named group and a Tab stop, so a keyboard can scroll it. When everything fits it is neither.",
      "The copy button is a Copy Button: it announces the result and reports a refused write.",
      "Code renders as text, never as injected HTML. Pass pre-highlighted markup through your own wrapper if you need colour.",
      "Line numbers are generated content and are not read as part of the code.",
    ],
    keyboard: [
      { key: "Tab", action: "Focus the copy button, then the code while it scrolls." },
      { key: "Arrow keys", action: "Scroll the focused code." },
    ],
    related: ["copy-button", "card", "tabs"],
  },
  layout: {
    api: [
      { prop: "Container size", type: '"sm" | "md" | "lg" | "xl" | "full"', defaultValue: '"lg"', description: "Max width of a centred column, with the 16px mobile and 24px md gutter." },
      { prop: "Stack gap", type: '"none" | "xs" | "sm" | "md" | "lg" | "xl"', defaultValue: '"md"', description: "Vertical flow: 0, 4, 8, 16, 24, or 32px between children." },
      { prop: "Group gap / align / justify / wrap", type: 'LayoutGap / "start" | "center" | "end" | "baseline" | "stretch" / "start" | "center" | "end" | "between" / boolean', defaultValue: '"sm" / "center" / "start" / true', description: "A horizontal row for toolbars. It wraps by default so action rows never overflow a phone." },
      { prop: "Grid columns / gap", type: "1 | 2 | 3 | 4 | 6 / LayoutGap", defaultValue: '3 / "md"', description: "A card grid that starts at one column (two for six) and steps up at sm and lg." },
      { prop: "Grid joined", type: "boolean", defaultValue: "false", description: "Drops the gap so neighbouring cells share one 1px border, and brings a hovered or focused cell to the front. Each direct child draws its own border; gap is ignored." },
      { prop: "asChild", type: "boolean", defaultValue: "false", description: "Render the child element, so a Container can be the page's main or a section." },
    ],
    accessibility: [
      "The primitives are plain divs by default and add no roles. Use asChild to put landmark elements such as main or section in place.",
      "Visual order follows source order. Do not reorder content with CSS in a way that breaks the reading and focus order.",
      "Group wraps instead of shrinking controls, so touch targets keep their size on narrow screens.",
      "Every gap maps to a literal Tailwind class, so nothing depends on dynamically generated class names.",
    ],
    related: ["section-heading", "card", "separator"],
  },
  "section-heading": {
    api: [
      { prop: "title", type: "ReactNode", description: "The section heading. Required." },
      { prop: "eyebrow / description", type: "ReactNode", description: "A short brand-coloured label above the title and a sentence below it." },
      { prop: "action", type: "ReactNode", description: "A link or button for the section, such as View all. It moves to the right from md." },
      { prop: "as", type: '"h2" | "h3" | "h4"', defaultValue: '"h2"', description: "The heading level. Keep the outline in order under the page's h1." },
      { prop: "size / align", type: '"sm" | "default" | "lg" / "start" | "center"', defaultValue: '"default" / "start"', description: "Title scale and alignment. Centre is for marketing sections, start for product pages." },
      { prop: "headingId", type: "string", description: "An id for the heading, so the wrapping section can use aria-labelledby." },
    ],
    accessibility: [
      "Renders a real heading at the level you choose, so the page outline stays navigable.",
      "Pair it with a section labelled by headingId to create a named region.",
      "The eyebrow uses the link token, which meets text contrast in both themes.",
      "Use PageHeader for the page's h1. SectionHeading is for everything below it.",
    ],
    related: ["page-header", "layout", "breadcrumbs"],
  },
  "theme-toggle": {
    api: [
      { prop: "ThemeToggle storageKey", type: "string", defaultValue: '"theme"', description: "The localStorage key that remembers the choice." },
      { prop: "ThemeToggle toDarkLabel / toLightLabel", type: "string", defaultValue: '"Switch to dark theme" / "Switch to light theme"', description: "The accessible name in each state. Localize both." },
      { prop: "ThemeToggle variant / size", type: "Button variant / size", defaultValue: '"ghost" / "icon"', description: "Any Button variant and size." },
      { prop: "ThemeToggle transition", type: '"none" | "reveal"', defaultValue: '"none"', description: "reveal grows the new theme from the button in a circle, through the View Transitions API. It switches at once under reduced motion and in browsers without the API." },
      { prop: "useTheme(storageKey?)", type: "(storageKey?: string) => { theme, resolvedTheme, setTheme }", description: 'theme is "light", "dark", or "system"; resolvedTheme is what is on screen. Every hook and toggle stays in sync, across tabs too.' },
      { prop: "ThemeScript storageKey / nonce", type: "string / string", description: "Render in head to apply the stored theme before paint. Pass a CSP nonce if your policy requires one." },
      { prop: "ThemeScript defaultTheme", type: '"light" | "dark" | "system"', defaultValue: '"system"', description: "The theme for a visitor who has not chosen one. ThemeToggle and useTheme on the page read it, so set it here only." },
    ],
    accessibility: [
      "The toggle is a button whose name says what it will do, such as Switch to dark theme.",
      "The icon follows the dark class through CSS, so it is correct before hydration, and the name updates after.",
      "A system preference is respected until the visitor chooses, and system changes apply live.",
      "Blocked storage does not break the toggle; the theme still changes for the current page.",
      "The reveal is skipped when the visitor asks for reduced motion. Focus stays on the toggle through it.",
    ],
    keyboard: [
      { key: "Enter / Space", action: "Switch between light and dark." },
    ],
    note: "The contract matches the Aback theme CSS: a dark class on html. Add suppressHydrationWarning to the html element, because ThemeScript changes its class before React hydrates.",
    related: ["button", "toggle-group", "dropdown-menu"],
  },
  "skip-link": {
    api: [
      { prop: "href", type: "string", defaultValue: '"#main-content"', description: "The hash of the main content's id." },
      { prop: "children", type: "ReactNode", defaultValue: '"Skip to content"', description: "The link text. Localize it." },
      { prop: "className", type: "string", description: "Adjust the revealed position, for example below a fixed banner." },
    ],
    accessibility: [
      "Place it first in the body so it is the first tab stop on every page.",
      "It is visually hidden until focused, then appears at the top left with a visible focus ring.",
      "Give the target an id and tabIndex={-1} if it is not natively focusable, so focus actually moves there.",
      "This satisfies WCAG 2.4.1 Bypass Blocks for repeated headers and navigation.",
    ],
    keyboard: [
      { key: "Tab", action: "Reveal the link from the top of the page." },
      { key: "Enter", action: "Move focus to the main content." },
    ],
    related: ["breadcrumbs", "table-of-contents"],
  },
  "table-of-contents": {
    api: [
      { prop: "items", type: "{ id: string; title: ReactNode; depth?: 1 | 2 | 3 }[]", description: "One entry per heading, using the heading's id. Required. An empty list renders nothing." },
      { prop: "title", type: "ReactNode", defaultValue: '"On this page"', description: "The visible heading of the list. It also names the navigation landmark." },
      { prop: "offset", type: "number", defaultValue: "96", description: "Pixels from the top of the viewport where a heading counts as reached. Match your sticky header." },
      { prop: "trackActive", type: "boolean", defaultValue: "true", description: "Follow the section in view. Turn it off for a static list." },
    ],
    accessibility: [
      "It is a nav landmark named by its visible title, with a list of ordinary anchor links.",
      "The active entry has aria-current=location, and a brand left border as well as colour.",
      "Links work before JavaScript loads and update the URL hash, so they can be shared.",
      "Give each heading scroll-margin-top so it is not hidden under a sticky header after the jump.",
    ],
    related: ["reading-progress", "breadcrumbs", "skip-link"],
  },
  "reading-progress": {
    api: [
      { prop: "target", type: "RefObject<HTMLElement | null>", description: "The element being read, such as the article. Without it, progress follows the whole document." },
      { prop: "className", type: "string", description: "Move or restyle the bar, such as below a fixed header with top-16." },
    ],
    accessibility: [
      "The bar is decorative and aria-hidden. Scroll position is already available to everyone.",
      "It never intercepts pointer events and is hidden when printing.",
      "Updates run once per animation frame and write a transform directly, so scrolling never re-renders the page.",
      "It sits at z-index 100, the top of the documented stack, so it is not covered by sticky headers.",
    ],
    related: ["table-of-contents", "progress"],
  },
  "share-buttons": {
    api: [
      { prop: "url / title", type: "string / string", description: "The absolute URL to share, and the text or subject where a network supports it. url is required." },
      { prop: "networks", type: '("x" | "linkedin" | "facebook" | "whatsapp" | "reddit" | "email")[]', defaultValue: '["x", "linkedin"]', description: "Which share links to render, in order." },
      { prop: "copyLink / nativeShare", type: "boolean / boolean", defaultValue: "true / false", description: "Add a copy-link button, and a native share button where the browser offers the Web Share API." },
      { prop: "showLabels", type: "boolean", defaultValue: "false", description: "Show network names next to the icons." },
      { prop: "labels", type: "{ share?, copyLink?, linkCopied?, email?, network? }", description: "Every word it writes, for translation. network is a function that returns the accessible name of a network's link, Share on LinkedIn by default." },
      { prop: "shareUrl(network, url, title)", type: "function", description: "The exported URL builder, for your own share layout." },
    ],
    accessibility: [
      "The controls are a named group, and every icon-only link has a name such as Share on LinkedIn.",
      "Network links are plain anchors that open in a new tab with noopener; email opens the mail app. Nothing loads from a third party until someone chooses to share.",
      "Copy link announces the result through Copy Button's live region.",
      "The native share button only renders where the browser supports it, so there is never a dead control.",
    ],
    related: ["copy-button", "button", "dropdown-menu"],
  },
  item: {
    api: [
      { prop: "Item variant", type: '"default" | "outline" | "muted"', defaultValue: '"default"', description: "default has no frame, for a feature in a list. outline is a bordered card row, for a link card. muted is a tinted row, for a file in a queue." },
      { prop: "Item size / align", type: '"sm" | "default" / "start" | "center"', defaultValue: '"default" / "start"', description: "Padding and gap, and whether the media sits on the first line or centres against the text." },
      { prop: "Item asChild", type: "boolean", defaultValue: "false", description: "Renders the child instead of a div. Use an anchor or a button to make the whole row one target, or an li inside a list." },
      { prop: "Item accent", type: "string", description: "A CSS colour for this item, such as var(--success) or a category colour. It colours the media icon and chip, and the hover border and wash of a link or button. The title keeps the text colour. It sets --item-accent, which you can also set yourself." },
      { prop: "ItemMedia variant", type: '"chip" | "icon" | "image"', defaultValue: '"chip"', description: "chip is the 40px brand square with a 20px icon. icon is a bare brand-coloured icon. image is a square thumbnail or logo." },
      { prop: "ItemTitle as", type: '"div" | "p" | "span" | "h2" | "h3" | "h4" | "h5"', defaultValue: '"div"', description: "The element for the title. Use a heading only when the item introduces a section of the page." },
      { prop: "ItemContent / ItemDescription / ItemActions", type: "components", description: "The text column, the muted second line, and trailing controls or a chevron." },
    ],
    accessibility: [
      "An Item is a plain div until you make it something else. Hover and focus styles only apply when it renders as a link or a button, so a static row never looks clickable.",
      "When the whole row is a link, keep other controls out of it. A button inside an anchor is invalid; put the action beside the link instead.",
      "Icons in ItemMedia are decoration next to a title and take aria-hidden. An image that carries meaning keeps its alt text.",
      "A list of items is still a list. Render the rows inside ul and li, or use asChild with an li, so the count is announced.",
      "An accent is decoration: the icon is hidden and the title says what the item is. Pick accent colours that reach 3:1 against the card if the icon has to be seen.",
    ],
    related: ["card", "stat", "empty-state"],
  },
  "bar-list": {
    api: [
      { prop: "items", type: "{ key?, label, value, href?, note? }[]", description: "The rows, in the order shown. Sort them first; bars are sized against the largest value. Required." },
      { prop: "total", type: "number", description: "The whole that shares are taken from. Defaults to the sum of the values, so pass it when the list is a top few of a larger set." },
      { prop: "showShare", type: "boolean", defaultValue: "true", description: "Writes each row's percentage of the total after its value." },
      { prop: "formatValue", type: "(value: number) => string", description: "Formats each value. Defaults to grouped digits, such as 1,204." },
      { prop: "linkComponent", type: "ElementType<{ href: string }>", defaultValue: '"a"', description: "The component for rows with an href, such as your router's `Link`, so moving between pages does not reload the app." },
      { prop: "empty", type: "ReactNode", defaultValue: '"Nothing to show yet."', description: "Shown instead of the list when there are no items." },
    ],
    accessibility: [
      "A plain list: each row reads its label, its value, and its share as text.",
      "The bars are decoration and hidden from assistive technology, since the numbers beside them say the same thing.",
      "A row with an href is a link named by its label. Long labels are truncated on screen and given in full through the title attribute.",
      "Name the list with aria-label or aria-labelledby when the heading above it is not enough.",
    ],
    related: ["column-chart", "meter", "stat"],
  },
  "column-chart": {
    api: [
      { prop: "title", type: "string", description: "Names the figure, the keyboard group, and the table caption. Required." },
      { prop: "points", type: "{ key?, label, longLabel?, value?, values? }[]", description: "One column each. label sits on the axis; longLabel is used in the tooltip and table. value for one series, values by series key for a stacked chart. Required." },
      { prop: "series", type: "{ key, label, color? }[]", description: "Stacks each column from these series, bottom first, and adds a legend. Colours default to steps of the Aback Blue ramp; any CSS colour works, such as var(--chart-2)." },
      { prop: "height", type: "number", defaultValue: "180", description: "The plot height in pixels, without the axis labels." },
      { prop: "formatValue / formatTick", type: "(value: number) => string", description: "Format values in the tooltip and table (such as 1,204 visits), and the y-axis ticks (compact by default, such as 1.2K)." },
      { prop: "empty", type: "ReactNode", defaultValue: '"No data in this period."', description: "Shown in a dashed box when every value is zero." },
      { prop: "showTable / periodLabel", type: "boolean / string", defaultValue: 'true / "Period"', description: "The View as table disclosure, and the header of its first column." },
    ],
    keyboard: [
      { key: "Tab", action: "Focuses the plot." },
      { key: "ArrowRight / ArrowLeft", action: "Reads the next or previous column in the tooltip." },
      { key: "Home / End", action: "Reads the first or last column." },
      { key: "Escape", action: "Hides the tooltip." },
    ],
    accessibility: [
      "The chart is a figure named by its title and total, so a screen reader hears what it shows before any detail.",
      "The plot is one focusable group. The arrow keys move a live tooltip (role status) across the columns, which announces each period and value; hover and tap do the same.",
      "Every value is also in a real table, with a caption and row headers, under View as table. Do not remove it unless the same numbers are on the page another way.",
      "Stacked series are told apart by the legend, the tooltip, and the table as well as by colour.",
      "The fade on the other columns is turned off under reduced motion.",
    ],
    related: ["bar-list", "stat", "table"],
    note: "One chart, deliberately simple: columns over a period, single or stacked. Column Chart is a client component, so formatValue and formatTick, being functions, have to be passed from a client component too.",
  },
  "confirm-dialog": {
    api: [
      { prop: "trigger", type: "ReactNode", description: "The element that opens the dialog, usually a Button. Leave it out and control open yourself." },
      { prop: "open / defaultOpen / onOpenChange", type: "boolean / boolean / (open: boolean) => void", description: "Controlled or uncontrolled visibility." },
      { prop: "title / description", type: "ReactNode", description: "Title names the decision and is required. Description states the consequence." },
      { prop: "onConfirm", type: "() => void | boolean | Promise<void | boolean>", description: "Runs the action. The dialog closes when it resolves, stays open when it returns false, and shows the message of anything it throws. Required." },
      { prop: "confirmText / confirmTextLabel", type: "string / ReactNode", description: "Text the person types before the action unlocks, such as the project name. Surrounding spaces are ignored. The field is labelled Type {confirmText} to confirm unless you pass a label." },
      { prop: "confirmLabel / pendingLabel / cancelLabel", type: "ReactNode", defaultValue: '"Confirm" / - / "Cancel"', description: "Name the action on the confirm button, such as Delete project. pendingLabel replaces it while the action runs." },
      { prop: "variant", type: '"destructive" | "default"', defaultValue: '"destructive"', description: "Colours the confirm button. Use default for consequential actions that are not destructive, such as publishing." },
      { prop: "errorMessage", type: "string", defaultValue: '"That did not work. Try again."', description: "Shown when onConfirm throws something without a message." },
      { prop: "children", type: "ReactNode", description: "Extra content between the description and the actions, such as a list of what will be removed." },
      { prop: "className", type: "string", description: "Layout adjustments on the panel." },
    ],
    keyboard: [
      { key: "Enter", action: "Confirms from the typing field once the text matches." },
      { key: "Escape", action: "Cancels, unless the action is running." },
      { key: "Tab", action: "Moves between the field, Cancel, and the confirm button; focus stays in the dialog." },
    ],
    accessibility: [
      "Built on Alert Dialog: role alertdialog, named by the title and described by the description, with focus trapped inside and returned to whatever opened it, with or without a trigger.",
      "Focus starts on Cancel, or in the typing field when there is one, so Enter never runs the action by accident.",
      "The typing field has a visible label that includes the text to type, in a monospace face.",
      "While the action runs, the confirm button is busy (aria-busy) and Escape and Cancel wait. A failure is shown as an alert inside the dialog and announced.",
      "Typed text and errors reset every time the dialog opens.",
    ],
    related: ["alert-dialog", "dialog", "button"],
  },
  "save-bar": {
    api: [
      { prop: "dirty", type: "boolean", description: "There are unsaved changes. The bar shows while this is true or there is an error. Required." },
      { prop: "onSave / onDiscard", type: "() => void", description: "Save is required. Leave onDiscard out to hide the Discard button." },
      { prop: "pending", type: "boolean", defaultValue: "false", description: "The save is running: Save shows a spinner and savingLabel, and Discard is disabled." },
      { prop: "error", type: "ReactNode", description: "Why the last save failed. It replaces the message and is announced." },
      { prop: "message / savedMessage", type: "ReactNode / string", defaultValue: '"You have unsaved changes" / "Changes saved"', description: "The bar's text, and the announcement after a clean save. A message that is not a plain string is shown but not announced." },
      { prop: "saveLabel / savingLabel / discardLabel", type: "ReactNode", defaultValue: '"Save changes" / "Saving" / "Discard"', description: "Button labels." },
      { prop: "regionLabel", type: "string", defaultValue: '"Unsaved changes"', description: "The accessible name of the bar, for translation." },
      { prop: "saveDisabled", type: "boolean", defaultValue: "false", description: "Keeps Save disabled, for example while the form is invalid." },
      { prop: "warnBeforeUnload", type: "boolean", defaultValue: "true", description: "Asks the browser to confirm a reload or a closed tab while dirty." },
      { prop: "useBeforeUnload(when)", type: "(when: boolean) => void", description: "The exported hook behind warnBeforeUnload, for a form without a Save Bar." },
    ],
    accessibility: [
      "The bar is a region named by regionLabel, so it can be found from the landmarks list while it is showing.",
      "A polite status region stays mounted while the bar is hidden, and announces unsaved changes and a clean save. A failed save is announced as an alert.",
      "Save is a real button with a busy state while it runs, so focus is not lost.",
      "The bar sticks to the bottom of its scroll container. Leave room under the form so the last field is not hidden behind it.",
      "Leaving inside your app is your router's job: block navigation with its own API and confirm with Confirm Dialog. useBeforeUnload covers reloads and closed tabs only, and the browser writes that prompt's text.",
    ],
    related: ["confirm-dialog", "field", "button"],
  },
  meter: {
    api: [
      { prop: "value", type: "number", description: "The measurement. Values outside min and max are clamped. Required." },
      { prop: "min / max", type: "number / number", defaultValue: "0 / 100", description: "The range the value is measured against." },
      { prop: "label", type: "ReactNode", description: "Visible caption and accessible name. Use aria-label when there is no room for one." },
      { prop: "valueLabel", type: "ReactNode", description: "The visible value beside the label, such as 82 / 100 or 7.2 of 10 GB. A string is also read out as the value." },
      { prop: "showValue", type: "boolean", defaultValue: "false", description: "Shows the rounded percentage beside the label when there is no valueLabel." },
      { prop: "valueText", type: "string", description: "What assistive technology reads for the value when valueLabel is not a plain string." },
      { prop: "tone", type: '"brand" | "neutral" | "success" | "warning" | "danger"', defaultValue: '"brand"', description: "Colours the fill. State what the colour means in the label or the value." },
      { prop: "size", type: '"sm" | "default" | "lg"', defaultValue: '"default"', description: "Track height: 4, 8, or 12 pixels." },
      { prop: "indicatorClassName", type: "string", description: "Restyles the fill. Prefer tone." },
    ],
    accessibility: [
      "Renders role meter with aria-valuenow, aria-valuemin, and aria-valuemax. A meter is a reading; use Progress for a task moving toward completion.",
      "The meter needs a name: a visible label, or aria-label when the layout has no room for one.",
      "A percentage is often the wrong thing to hear. A string valueLabel, or valueText, replaces it, so 7.2 of 10 GB is not read as 72.",
      "Tone is supplementary. Pair it with words such as Good, Fair, or Weak, since the fill colour is not announced.",
      "Screen reader support for role meter is uneven. The visible label and value carry the same information for everyone.",
    ],
    related: ["progress", "stat", "badge"],
  },
  panel: {
    api: [
      { prop: "title", type: "ReactNode", description: "The heading of the zone. It also names the group for assistive technology." },
      { prop: "icon", type: "ReactNode", description: "A decorative 16px icon before the title." },
      { prop: "actions", type: "ReactNode", description: "Sits at the end of the heading row: a copy button, a badge, a reset link." },
      { prop: "description", type: "ReactNode", description: "One line under the heading." },
      { prop: "as", type: '"h2" | "h3" | "h4" | "h5"', defaultValue: '"h3"', description: "Heading level. A panel sits inside a card whose title is one level up." },
      { prop: "variant", type: '"muted" | "card"', defaultValue: '"muted"', description: "muted for options and results. card for a sub-panel nested inside a muted one." },
      { prop: "size", type: '"sm" | "default"', defaultValue: '"default"', description: "Padding and gap: 12 or 16 pixels." },
    ],
    accessibility: [
      "A titled panel is a group named by its heading, so the controls inside are announced as part of it. It is not a landmark, so many panels do not crowd the landmark list.",
      "Without a title the panel is a plain container with no role.",
      "Set as to keep heading levels in order: h3 under a card titled with h2, h4 for a nested panel.",
      "The icon is decorative and hidden from assistive technology.",
    ],
    related: ["card", "field", "description-list"],
  },
  prose: {
    api: [
      { prop: "size", type: '"default" | "lg"', defaultValue: '"default"', description: "default is 14px muted text for guides, legal pages, and product articles. lg is 17px near-ink text for long reading such as a blog post." },
      { prop: "asChild", type: "boolean", defaultValue: "false", description: "Renders the child instead of a div, such as an article element." },
      { prop: "className", type: "string", description: "Adjust the container. max-w-none removes the 72ch measure." },
      { prop: "dangerouslySetInnerHTML", type: "{ __html: string }", description: "HTML rendered from Markdown elsewhere. Sanitize it first; Prose styles the markup and does not clean it." },
    ],
    accessibility: [
      "Prose changes how elements look, never what they are. Headings, lists, tables, and links keep their native semantics.",
      "Start at h2 inside it. The page title is the page's h1 and belongs outside the prose.",
      "Links are underlined at rest. The link colour alone is too close to body text to tell them apart, and they show a focus outline.",
      "Tables stay real tables so headers still label their cells. Give column headers scope=col, and wrap a wide table in a scrolling container of your own.",
      "Body text is capped at about 72 characters per line.",
    ],
    related: ["code-block", "table-of-contents", "reading-progress"],
    note:
      "Every rule has zero specificity, so a class on an element inside the prose wins, including the classes of another component. Elements without classes are styled, so render app components that hold plain markup outside the Prose.",
  },
  listbox: {
    api: [
      { prop: "Listbox value / defaultValue / onValueChange", type: "string / string / (value: string) => void", description: "Controlled or uncontrolled selection." },
      { prop: "Listbox name / required / disabled", type: "string / boolean / boolean", description: "name adds the value to a native form submit. required and disabled behave as on a native select." },
      { prop: "Listbox id / aria-label / aria-labelledby / aria-describedby / aria-invalid / aria-required", type: "string / string / string / string / boolean / boolean", description: "Labelling for the trigger, which is the control. Field sets these for you when Listbox is its child." },
      { prop: "ListboxTrigger size", type: '"sm" | "default"', defaultValue: '"default"', description: "Trigger height: 32 or 36 pixels. It fills its container; set a width with className." },
      { prop: "ListboxValue placeholder", type: "ReactNode", description: "Shown in muted text until a value is chosen." },
      { prop: "ListboxContent position / align / side", type: '"popper" | "item-aligned" / "start" | "center" | "end" / "top" | "bottom"', defaultValue: '"popper"', description: "popper opens the list under the trigger at the trigger's width. item-aligned overlays the trigger with the chosen option in place." },
      { prop: "ListboxItem value / disabled", type: "string / boolean", description: "One option. Its children are the option's text and are shown in the trigger once chosen." },
      { prop: "ListboxGroup / ListboxLabel / ListboxSeparator", type: "components", description: "A named group of options and a divider between groups." },
    ],
    accessibility: [
      "The trigger is a combobox button with aria-expanded, and the list is a listbox of options. The chosen option has a check mark, so selection is not shown by colour alone, and aria-selected while it is the focused one.",
      "The trigger needs a name: a Field or label pointing at its id, or aria-label.",
      "Focus moves into the list on open and returns to the trigger on close. The rest of the page is hidden from assistive technology while the list is open.",
      "With name set, a hidden native select carries the value, so the choice is included in a native form submit.",
      "Prefer the native Select for a long plain list, a phone-first form, or a page that must work without JavaScript.",
    ],
    keyboard: [
      { key: "Enter / Space / Arrow Down / Arrow Up", action: "Open the list from the trigger." },
      { key: "Arrow Down / Arrow Up", action: "Move through the options, skipping disabled ones." },
      { key: "Home / End", action: "Jump to the first or last option." },
      { key: "A to Z", action: "Jump to the next option that starts with the typed characters." },
      { key: "Enter / Space", action: "Choose the focused option and close the list." },
      { key: "Escape", action: "Close the list without changing the value." },
    ],
    related: ["select", "combobox", "dropdown-menu"],
  },
  "arrow-link": {
    api: [
      { prop: "href", type: "string", description: "The destination. Leave it out with asChild and set it on the child." },
      { prop: "external", type: "boolean", defaultValue: "false", description: "A link to another site. The arrow points up and out, the link opens in a new tab with `rel=\"noopener noreferrer\"`, and screen readers hear \"opens in a new tab\". A `target` or `rel` you pass is kept." },
      { prop: "tone", type: '"link" | "foreground"', defaultValue: '"link"', description: "`link` is the link colour, underlined on hover. `foreground` is ink text over a hairline rule, for editorial pages." },
      { prop: "size", type: '"sm" | "default" | "lg"', defaultValue: '"default"', description: "Text size: 12, 14, or 16 pixels, with the arrow scaled to match." },
      { prop: "asChild", type: "boolean", defaultValue: "false", description: "Renders the child, such as a router `Link`, with the arrow inside it." },
      { prop: "arrowLinkVariants({ tone, size })", type: "function", description: "The class string on its own, for a template that cannot use asChild." },
    ],
    accessibility: [
      "Renders a real anchor, so it is announced as a link and opens with Enter.",
      "The arrow is decorative and hidden from assistive technology; the text is the link's name.",
      "An external link adds visually hidden text, \"(opens in a new tab)\", so the new tab is not a surprise.",
      "The arrow's direction repeats what the destination is, but the words must still say where the link goes. Avoid \"Click here\".",
    ],
    related: ["link-list", "button", "breadcrumbs"],
  },
  "link-list": {
    api: [
      { prop: "LinkList", type: "ul", description: "The list. Native list props pass through, including aria-label." },
      { prop: "LinkListItem href", type: "string", description: "The destination. Leave it out with asChild and set it on the child." },
      { prop: "LinkListItem description", type: "ReactNode", description: "A short note under the label. It is inside the link, so it is part of the link's name." },
      { prop: "LinkListItem external", type: "boolean", defaultValue: "false", description: "Opens in a new tab with an up-and-out arrow, and says so to screen readers." },
      { prop: "LinkListItem asChild", type: "boolean", defaultValue: "false", description: "Renders the child, such as a router `Link`, as the link. Its own content is the label: keep it to text or one element." },
      { prop: "LinkListItem itemProps", type: "ComponentProps<\"li\">", description: "Props for the list item around the link." },
    ],
    accessibility: [
      "A real list of real links, so screen readers announce how many destinations there are.",
      "Each row is one link, the whole width of the list, so the target is large on a phone.",
      "The note is part of the link's name. Keep it short, because it is read every time the link is focused.",
      "Wrap the list in a `nav` with a name when it is a navigation region, such as \"Where next\".",
    ],
    related: ["arrow-link", "item", "pagination"],
  },
  "search-trigger": {
    api: [
      { prop: "placeholder", type: "string", defaultValue: '"Search"', description: "The hint in the field. It is also the button's accessible name unless you pass aria-label." },
      { prop: "onClick", type: "(event) => void", description: "Open your search here, usually a CommandDialog. The shortcut clicks the button, so it runs this too." },
      { prop: "shortcut", type: "string | false", defaultValue: '"k"', description: "The letter that opens search with ⌘ on Apple keyboards and Ctrl elsewhere, from anywhere on the page. The hint shows from 640px. Pass false for none." },
      { prop: "size", type: '"default" | "lg"', defaultValue: '"default"', description: "default is the 40px field for a header. lg is the 56 to 60px field at the top of a home or directory page." },
      { prop: "disabled", type: "boolean", description: "Disables the button and its shortcut." },
    ],
    accessibility: [
      "It is a real button, not a fake text field, so screen readers announce what pressing it does. The dialog it opens holds the actual search input.",
      "aria-keyshortcuts announces the shortcut. The visible hint is hidden from assistive technology so it is not read twice.",
      "The hint reads ⌘K on Apple devices and Ctrl K elsewhere. It appears after hydration, so the server never shows the wrong key.",
      "When two triggers are on one page, such as a header and a hero, the shortcut opens search once.",
    ],
    keyboard: [
      { key: "Enter / Space", action: "Opens search." },
      { key: "⌘K / Ctrl+K", action: "Opens search from anywhere on the page, unless another handler already took the key or a modal covers the trigger." },
    ],
    related: ["command", "input-group", "kbd"],
  },
  "status-indicator": {
    api: [
      { prop: "children", type: "ReactNode", description: "The status in words, such as Live or In review. Required: the mark alone is decoration." },
      { prop: "tone", type: '"success" | "brand" | "warning" | "danger" | "neutral"', defaultValue: '"neutral"', description: "The colour of the mark, from the theme's status roles." },
      { prop: "shape", type: '"solid" | "half" | "outline"', defaultValue: '"solid"', description: "`solid` for done or live, `half` for in progress, `outline` for planned or not started. The shape carries the state for readers who cannot tell the colours apart." },
      { prop: "pulse", type: "boolean", defaultValue: "false", description: "Pulses the mark for something happening now. It stops under reduced motion." },
    ],
    accessibility: [
      "The mark is hidden from assistive technology. The word is what is read, so the status never depends on colour.",
      "Shape repeats the state as well: solid, half, and open squares read differently in greyscale.",
      "It is static text, not a live region. When a status changes while someone is on the page, announce the change with a status message or a toast.",
    ],
    related: ["badge", "meter", "stat"],
  },
  "segmented-control": {
    api: [
      { prop: "value / defaultValue / onValueChange", type: "string / string / (value: string) => void", description: "Controlled or uncontrolled choice. onValueChange runs on click and on each arrow key." },
      { prop: "name", type: "string", description: "Submits the chosen value with a native form under this name." },
      { prop: "aria-label / aria-labelledby", type: "string", description: "Names the group. Required: a `<label>` cannot name a group." },
      { prop: "size", type: '"sm" | "default"', defaultValue: '"default"', description: "Track height: 32 or 36 pixels, matching the control grid." },
      { prop: "orientation", type: '"horizontal" | "vertical"', defaultValue: '"horizontal"', description: "vertical stacks the options. It also sets which arrow keys work." },
      { prop: "fullWidth", type: "boolean", defaultValue: "false", description: "Stretches to the container and shares the width equally between the options." },
      { prop: "disabled / required", type: "boolean", description: "Disables or requires the whole group. An item can be disabled on its own." },
      { prop: "SegmentedControlItem value", type: "string", description: "The option's value. Its children are the label; an icon-only option needs an aria-label." },
    ],
    accessibility: [
      "A radio group: one tab stop, the arrow keys move the choice, and each option is a radio with aria-checked.",
      "The chosen option is raised with a surface, a border, and a shadow, so the choice does not depend on colour.",
      "Use it for two to five short options. More options, or long labels, belong in a Radio Group or a Select.",
      "Use Toggle Group instead when more than one option can be on at once, or when the buttons act rather than choose.",
    ],
    keyboard: [
      { key: "Tab", action: "Moves focus into the group, to the chosen option, and out again." },
      { key: "ArrowRight / ArrowLeft", action: "Chooses the next or previous option, skipping disabled ones, and wraps at the ends." },
      { key: "ArrowDown / ArrowUp", action: "The same in a vertical control. They do nothing in a horizontal one." },
      { key: "Space", action: "Chooses the focused option when it is not chosen yet." },
    ],
    related: ["radio-group", "toggle-group", "tabs"],
  },
  "tab-nav": {
    api: [
      { prop: "TabNav", type: "nav", description: "The scrolling row. Give it an aria-label, such as Settings. Native nav props pass through." },
      { prop: "TabNavLink href", type: "string", description: "The page this link loads. Leave it out with asChild and set it on the child." },
      { prop: "TabNavLink active", type: "boolean", description: "Marks the page on screen: sets `aria-current=\"page\"` and draws the underline. An aria-current you set yourself is kept." },
      { prop: "TabNavLink asChild", type: "boolean", defaultValue: "false", description: "Renders the child, such as a router `Link`, as the link." },
    ],
    accessibility: [
      "Navigation, not a tab panel: real links in a named `nav`, so each one has a URL, opens in a new tab, and works without JavaScript.",
      "The current page has `aria-current=\"page\"`, which screen readers announce, and a 2px underline, so it is not shown by colour alone.",
      "The row scrolls sideways on a narrow screen. The current link is scrolled into the middle, and a link reached with Tab is brought clear of the edge fade.",
      "Use Tabs instead when the panels are on the same page and should switch without loading a new one.",
    ],
    keyboard: [
      { key: "Tab", action: "Moves to the next link in the row, scrolling it into view." },
      { key: "Enter", action: "Follows the link." },
    ],
    related: ["tabs", "breadcrumbs", "pagination"],
    note: "Pass the current route to `active`, for example `active={pathname === href}` with your router. The row watches `aria-current`, so a client-side navigation scrolls the new page into view.",
  },
  countdown: {
    api: [
      { prop: "endsAt", type: "Date | number", description: "When the time runs out, as a Date or epoch milliseconds. Required." },
      { prop: "label", type: "string", defaultValue: '"Time remaining"', description: "The timer's accessible name, also used in its announcements." },
      { prop: "warnBelow", type: "number", defaultValue: "60", description: "Seconds left at which the warning starts: an alarm icon, the danger colour, and one announcement. 0 turns it off." },
      { prop: "onComplete", type: "() => void", description: "Runs once when the time runs out, and again only after endsAt changes." },
      { prop: "showIcon", type: "boolean", defaultValue: "true", description: "Shows the clock icon, which changes with the state." },
      { prop: "size", type: '"sm" | "default" | "lg"', defaultValue: '"default"', description: "Text size: 14, 16, or 24 pixels." },
      { prop: "formatCountdown(milliseconds)", type: "function", description: "The formatter on its own: `m:ss` under an hour and `h:mm:ss` from an hour, rounding partial seconds up." },
    ],
    accessibility: [
      "A `role=\"timer\"` region with a name. Timers are not live regions, so screen readers do not read every tick.",
      "The digits are hidden from assistive technology and replaced by words, such as \"4 minutes 59 seconds left\", for anyone who reads the timer.",
      "A separate status message announces the warning once, and \"time is up\" once, so the important moments are heard without noise.",
      "The warning changes the icon from a clock to an alarm, not only the colour. The pulse stops under reduced motion.",
      "Before hydration it shows `--:--`, so a statically rendered page does not show a time that is already wrong.",
    ],
    related: ["relative-time", "progress", "meter"],
    note: "The countdown measures against the browser's clock. For an exam or a payment hold, keep the deadline on the server and treat the countdown as a display: check the time again when the answer is submitted.",
  },
  "file-list": {
    api: [
      {
        prop: "label",
        type: "string",
        defaultValue: "\"Files\"",
        description: "Names the list for assistive technology, such as \"Files to merge\"."
      },
      {
        prop: "children",
        type: "FileListItem elements",
        description: "One row for each file. Give every row a stable key, not its index: focus follows a row by its key."
      },
      {
        prop: "count / totalSize",
        type: "number",
        description: "The header's figures. count defaults to the number of rows passed directly as children; totalSize is in bytes. The header shows when you pass either of these, onClear, or actions."
      },
      {
        prop: "onClear / clearLabel",
        type: "() => void / ReactNode",
        defaultValue: "undefined / \"Clear all\"",
        description: "Shows a button in the header that clears the list, while there are rows."
      },
      {
        prop: "actions",
        type: "ReactNode",
        description: "More header controls, such as a sort button."
      },
      {
        prop: "formatCount / formatSize",
        type: "(count: number) => string / (bytes: number) => string",
        defaultValue: "\"3 files\" / formatFileSize",
        description: "Write the count and every size in the list, for translation."
      },
      {
        prop: "movedMessage",
        type: "(name: string, position: number, count: number) => string",
        defaultValue: "\"a.pdf moved to position 2 of 3\"",
        description: "Announced after a row moves. Positions start at 1."
      },
      {
        prop: "empty",
        type: "ReactNode",
        defaultValue: "\"No files yet.\"",
        description: "Shown in the frame when there are no rows. Pass null to show nothing."
      },
      {
        prop: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "Disables every built-in control in the list, for example while the files are being processed."
      },
      {
        prop: "FileListItem name",
        type: "string",
        description: "The file name. A long one is cut in the middle, so the extension and the letters before it stay in view. Required."
      },
      {
        prop: "FileListItem size / meta",
        type: "number / ReactNode",
        description: "Bytes, and anything else worth knowing after the size, such as \"12 pages\"."
      },
      {
        prop: "FileListItem status",
        type: "\"ready\" | \"uploading\" | \"done\" | \"error\"",
        defaultValue: "\"ready\"",
        description: "Sets the word, the icon, and the bar."
      },
      {
        prop: "FileListItem statusLabel",
        type: "string",
        defaultValue: "\"Uploading\", \"Done\", or \"Failed\"",
        description: "The word for the status, such as \"Waiting\" or \"Compressing\". Nothing is written for ready unless you set it."
      },
      {
        prop: "FileListItem progress",
        type: "number",
        description: "Percent uploaded, from 0 to 100. Leave it out while it is not known, and the bar moves without a number."
      },
      {
        prop: "FileListItem error",
        type: "ReactNode",
        description: "What went wrong and what to do about it. Shown while status is error."
      },
      {
        prop: "FileListItem media",
        type: "ReactNode",
        defaultValue: "a file icon",
        description: "A thumbnail or an icon. An img is drawn as a 40px square. Pass null to leave it out."
      },
      {
        prop: "FileListItem actions",
        type: "ReactNode",
        description: "Your own controls before the built-in ones, such as Download or Unlock."
      },
      {
        prop: "FileListItem onRemove",
        type: "() => void",
        description: "Shows Remove."
      },
      {
        prop: "FileListItem onRetry / retryLabel",
        type: "() => void / string",
        defaultValue: "undefined / \"Retry\"",
        description: "Shows a retry button while status is error. Its accessible name adds the file name to the label."
      },
      {
        prop: "FileListItem onMoveUp / onMoveDown",
        type: "() => void",
        description: "Show the two move buttons. Leave onMoveUp out on the first row and onMoveDown out on the last: the missing one is drawn disabled."
      },
      {
        prop: "FileListItem removeLabel / moveUpLabel / moveDownLabel",
        type: "string",
        defaultValue: "\"Remove a.pdf\" / \"Move a.pdf up\" / \"Move a.pdf down\"",
        description: "Accessible names and titles of the icon buttons, for translation."
      },
      {
        prop: "FileListItem disabled",
        type: "boolean",
        defaultValue: "false",
        description: "Disables this row's built-in controls."
      }
    ],
    accessibility: [
      "The rows are a real list with a name, so a screen reader says how many files there are.",
      "The full file name is always read and is also the title, even when the middle is cut on screen.",
      "Every status is a word, with an icon and a colour as well. The bar is named after its file.",
      "Removing a row moves focus to the next row's Remove button, or the previous one, or the list itself when the last file goes. A keyboard user never starts again from the top of the page.",
      "A row that moves keeps focus on the button that moved it, or on its partner at either end, and its new position is announced.",
      "A file that fails is announced with its error. Finished files are not, because a batch would talk without a break: announce the end of the whole batch yourself, or show it with Task Progress."
    ],
    keyboard: [
      {
        key: "Tab",
        action: "Moves through each row's controls: your own, move up, move down, remove, retry."
      },
      {
        key: "Enter / Space",
        action: "Presses the focused button. Press again to move a row further."
      }
    ],
    related: [
      "dropzone",
      "progress",
      "item"
    ],
    note: "Pair it with Dropzone, which picks the files. File List holds no state and uploads nothing: you pass the rows and change them in the handlers. Dragging rows is not built in; the move buttons work with every pointer and keyboard."
  },
  "filter-chips": {
    api: [
      {
        prop: "FilterChips type",
        type: "\"single\" | \"multiple\"",
        description: "One choice at a time, or any number. In both, pressing a chip that is on clears it. Required."
      },
      {
        prop: "FilterChips value / defaultValue / onValueChange",
        type: "string | string[]",
        description: "Controlled or uncontrolled choice, shaped by type. Clearing gives an empty string in single mode and removes the value from the array in multiple mode."
      },
      {
        prop: "FilterChips label",
        type: "string",
        description: "The accessible name of the group, such as Status. With a visible heading, use `aria-labelledby` instead."
      },
      {
        prop: "FilterChips scroll",
        type: "boolean",
        defaultValue: "false",
        description: "Below 640 pixels, keeps the chips on one row that scrolls sideways and starts at the first choice. Without it they wrap."
      },
      {
        prop: "FilterChips disabled / loop / orientation / dir",
        type: "boolean / boolean / \"horizontal\" | \"vertical\" / \"ltr\" | \"rtl\"",
        defaultValue: "false / true / - / -",
        description: "Radix Toggle Group options: disable every chip, wrap arrow keys around at the ends, limit them to one axis, and set the reading direction."
      },
      {
        prop: "FilterChip value",
        type: "string",
        description: "Identifies the filter. Required, and unique in the group."
      },
      {
        prop: "FilterChip count",
        type: "number | string",
        description: "How many results the filter has. Pass a string to format large numbers for your locale. 0 is shown."
      },
      {
        prop: "FilterChip icon",
        type: "ReactNode",
        description: "A decorative 16px icon before the label."
      },
      {
        prop: "FilterChip disabled",
        type: "boolean",
        defaultValue: "false",
        description: "Turns one chip off. The arrow keys skip it."
      }
    ],
    accessibility: [
      "In single mode the group is a radiogroup of radios; in multiple mode it is a toolbar of buttons with `aria-pressed`. Both come from Radix Toggle Group.",
      "A chip that is on has a tick in its corner and a stronger border, so the choice is not shown by colour alone. The tick takes no room, so the other chips do not move.",
      "The count is part of the name and is read after a pause, as in Forms, 18.",
      "Name the group with `label` or `aria-labelledby`. A screen reader user hears what is being filtered.",
      "Announce the result yourself: put the number of matches in an element with `role=\"status\"`, as the example does."
    ],
    keyboard: [
      {
        key: "Tab",
        action: "Enters the group at the first chip that is on, or leaves it."
      },
      {
        key: "Arrow keys",
        action: "Move between chips without choosing."
      },
      {
        key: "Home / End",
        action: "Move to the first or last chip."
      },
      {
        key: "Space / Enter",
        action: "Turns the focused chip on or off."
      }
    ],
    related: [
      "toggle-group",
      "segmented-control",
      "checkbox",
      "badge"
    ],
    note: "For a list that always has one choice, add an All chip and fall back to it: `onValueChange={(value) => setStatus(value || \"all\")}`."
  },
  "form-dialog": {
    api: [
      {
        prop: "trigger",
        type: "ReactNode",
        description: "The element that opens the dialog, usually a Button. Leave it out and control open yourself."
      },
      {
        prop: "open / defaultOpen / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        defaultValue: "- / false / -",
        description: "Controlled or uncontrolled visibility."
      },
      {
        prop: "title / description",
        type: "ReactNode",
        description: "Title names the task and is required. Description adds one line of context."
      },
      {
        prop: "children",
        type: "ReactNode",
        description: "The fields. Give each one a `name` to find it in the form data. They scroll between the header and the buttons when they do not fit."
      },
      {
        prop: "onSubmit",
        type: "(data: FormData, event: FormEvent<HTMLFormElement>) => void | boolean | Promise<void | boolean>",
        description: "Runs after native validation passes. The dialog closes when it resolves, stays open when it returns false, and shows the message of anything it throws. Required."
      },
      {
        prop: "submitLabel / pendingLabel / cancelLabel",
        type: "ReactNode",
        defaultValue: "\"Save\" / - / \"Cancel\"",
        description: "Name the action on the submit button, such as Create project. pendingLabel replaces it while the submit runs."
      },
      {
        prop: "submitDisabled",
        type: "boolean",
        defaultValue: "false",
        description: "Keeps the form from being submitted, by the button or by Enter."
      },
      {
        prop: "errorMessage",
        type: "string",
        defaultValue: "\"That did not work. Try again.\"",
        description: "Shown when onSubmit throws something without a message."
      },
      {
        prop: "guardUnsaved",
        type: "boolean",
        defaultValue: "false",
        description: "Asks before Escape, a press outside, Cancel, or the close button loses what was entered. It notices typing, changed native controls, and changed values of controls that have a `name`."
      },
      {
        prop: "unsavedMessage / keepEditingLabel / discardLabel",
        type: "ReactNode",
        defaultValue: "\"Discard what you entered?\" / \"Keep editing\" / \"Discard\"",
        description: "The question guardUnsaved asks, and its two answers."
      },
      {
        prop: "size",
        type: "\"sm\" | \"default\" | \"lg\" | \"xl\"",
        defaultValue: "\"default\"",
        description: "The widest the dialog gets: 384, 512, 672, or 896 pixels."
      },
      {
        prop: "closeLabel",
        type: "string",
        defaultValue: "\"Close\"",
        description: "Accessible name of the close button in the corner."
      },
      {
        prop: "className",
        type: "string",
        description: "Styles the panel."
      }
    ],
    accessibility: [
      "Built on Dialog: named by the title, described by the description, with focus trapped inside and returned to whatever opened it.",
      "Focus starts in the first field. Enter submits from any single-line field, because it is a real form with a submit button.",
      "While the submit runs, the submit button is busy and stays focusable, Cancel is disabled, and Escape and a press outside do nothing, so focus is never lost.",
      "An error is announced as an alert and shown above the buttons, outside the part that scrolls. What was entered is kept.",
      "The unsaved question replaces the buttons instead of opening a second dialog. Focus moves to Keep editing, and going back returns to the last field.",
      "Label every field with Field. The dialog does not label them for you."
    ],
    keyboard: [
      {
        key: "Enter",
        action: "Submits from a single-line field."
      },
      {
        key: "Escape",
        action: "Closes the dialog, unless the submit is running. With guardUnsaved it asks first, and a second Escape goes back to editing."
      },
      {
        key: "Tab",
        action: "Moves between the fields and the buttons; focus stays in the dialog."
      }
    ],
    related: [
      "dialog",
      "confirm-dialog",
      "field",
      "save-bar"
    ],
    note: "The browser's own validation runs first, so `required` and `type=\"email\"` work without code. Check everything again on the server, and throw an Error with a message a person can act on."
  },
  "line-chart": {
    api: [
      {
        prop: "title",
        type: "string",
        description: "Names the figure, the keyboard group, and the table caption. Required."
      },
      {
        prop: "points",
        type: "{ key?, label, longLabel?, value?, values? }[]",
        description: "One position along the axis each. label sits on the axis; longLabel is used in the tooltip and table. value for one line, values by series key for several. null or a missing value leaves a gap. Required."
      },
      {
        prop: "series",
        type: "{ key, label, color?, dashed? }[]",
        description: "Draws one line for each, with a legend for two or more. Colours default to the chart tokens in order; any CSS colour works. dashed is for a comparison, such as the previous period. Keep it to five."
      },
      {
        prop: "area",
        type: "boolean",
        defaultValue: "false",
        description: "Tints the area between each solid line and zero."
      },
      {
        prop: "height",
        type: "number",
        defaultValue: "180",
        description: "The plot height in pixels, without the axis labels."
      },
      {
        prop: "startAtZero",
        type: "boolean",
        defaultValue: "true",
        description: "Starts the axis at zero. Turn it off when small changes in large numbers matter, such as a rating around 1,500. area always includes zero."
      },
      {
        prop: "formatValue / formatTick",
        type: "(value: number) => string",
        description: "Format values in the summary, tooltip, and table (such as 1,204 visits), and the y-axis ticks (compact by default, such as 1.2K)."
      },
      {
        prop: "empty",
        type: "ReactNode",
        defaultValue: "\"No data in this period.\"",
        description: "Shown in a dashed box when no point has a value. A row of zeros is data, and is drawn."
      },
      {
        prop: "showTable / tableLabel",
        type: "boolean / ReactNode",
        defaultValue: "true / \"View as table\"",
        description: "The disclosure with every value in a table, and its text."
      },
      {
        prop: "periodLabel / valueLabel",
        type: "string",
        defaultValue: "\"Period\" / \"Value\"",
        description: "Headers of the table's first column, and of the value column when there are no series."
      },
      {
        prop: "missingLabel",
        type: "string",
        defaultValue: "\"No data\"",
        description: "Written in the tooltip and table where a point has no value."
      },
      {
        prop: "summary",
        type: "string",
        defaultValue: "\"From 12 to 18.\"",
        description: "What the chart shows, read after its title."
      },
      {
        prop: "instructions",
        type: "string",
        defaultValue: "\"Use the left and right arrow keys to read each value.\"",
        description: "How to read the plot, announced when it takes focus."
      },
      {
        prop: "Sparkline values",
        type: "(number | null)[]",
        description: "Oldest first. null leaves a gap. The line fills its own range from lowest to highest, so write the value beside it. Required."
      },
      {
        prop: "Sparkline label",
        type: "string",
        description: "What the values are, such as \"Visitors, last 30 days\". Read before the trend. Required."
      },
      {
        prop: "Sparkline tone",
        type: "\"brand\" | \"neutral\" | \"success\" | \"warning\" | \"danger\"",
        defaultValue: "\"brand\"",
        description: "Colours the line. Say what the colour means in the text beside it."
      },
      {
        prop: "Sparkline area",
        type: "boolean",
        defaultValue: "false",
        description: "Tints the space under the line."
      },
      {
        prop: "Sparkline formatValue / summary",
        type: "(value: number) => string / string",
        defaultValue: "undefined / \"Trend: 12 to 48, up 300%\"",
        description: "Format the values in the summary, or replace it, for example to translate it."
      }
    ],
    keyboard: [
      {
        key: "Tab",
        action: "Focuses the plot."
      },
      {
        key: "ArrowRight / ArrowLeft",
        action: "Reads the next or previous point. From nothing, starts at the first or the last."
      },
      {
        key: "Home / End",
        action: "Reads the first or last point."
      },
      {
        key: "Escape",
        action: "Hides the crosshair and tooltip. With nothing to hide, it is left to a dialog around the chart."
      }
    ],
    accessibility: [
      "The chart is a figure named by its title and where each line starts and ends, so a screen reader hears the point of it before any detail.",
      "The plot is one focusable group. The arrow keys move a crosshair, and a status region announces each point with every series; hover and tap show the same values in the tooltip.",
      "Every value is also in a real table, with a caption and row headers, under View as table. Do not remove it unless the same numbers are on the page another way.",
      "Each series has its own marker shape as well as a colour, along the line, in the legend, and in the tooltip. A comparison is dashed too.",
      "A missing value is a gap and is read as \"No data\", never drawn as zero.",
      "Sparkline is an image named by its label and its trend. The percentage is left out when the first value is zero or negative, where it means nothing."
    ],
    related: [
      "column-chart",
      "bar-list",
      "stat"
    ],
    note: "Use Column Chart for amounts that add up over each period, and Line Chart for a level that moves. There is one y-axis by design: show two different units as two charts. Line Chart is a client component, so formatValue and formatTick, being functions, have to be passed from a client component too."
  },
  "nav-progress": {
    api: [
      {
        prop: "active",
        type: "boolean",
        description: "A page is loading. Pass your router's own pending state. Required."
      },
      {
        prop: "delay",
        type: "number",
        defaultValue: "150",
        description: "Milliseconds to wait before the bar shows, so a quick page change shows nothing. At least 32."
      },
      {
        prop: "label",
        type: "string",
        defaultValue: "\"Loading page\"",
        description: "Names the bar, and is announced once when a page is slow to load."
      }
    ],
    accessibility: [
      "The bar is a progressbar without a value while it shows, because how much is left is not known. It is hidden from assistive technology the rest of the time.",
      "The label is announced once, and only after the bar has been showing for a second. The new page announces itself, so a normal page change is not talked over.",
      "The bar never takes focus or clicks.",
      "Under reduced motion it stands still, faded across the full width, instead of moving.",
      "It sits below the notch on a phone, through the safe-area inset."
    ],
    related: [
      "progress",
      "reading-progress",
      "spinner"
    ],
    note: "Render one, near the root of the app, and keep it mounted. In React Router pass active={useNavigation().state !== \"idle\"}. The Next.js App Router has no pending state for the whole app: set your own when a link is clicked, and clear it when usePathname or useSearchParams changes."
  },
  sidebar: {
    api: [
      {
        prop: "Sidebar aria-label",
        type: "string",
        defaultValue: "\"Main\"",
        description: "Names the navigation landmark. Give each one its own name when a page has two. `aria-labelledby` works too."
      },
      {
        prop: "Sidebar variant",
        type: "\"panel\" | \"plain\"",
        defaultValue: "\"panel\"",
        description: "`panel` has a surface and a right border. `plain` has neither, for a docs column or inside a Sheet."
      },
      {
        prop: "Sidebar collapsed",
        type: "boolean",
        defaultValue: "false",
        description: "Shows only the icons, 64 pixels wide instead of 256. Labels become accessible names and tooltips, a count becomes a dot, and a group opens its pages beside its icon. The root carries `data-collapsed`, so your own header can react with `group-data-[collapsed]/sidebar:hidden`."
      },
      {
        prop: "Sidebar linkComponent",
        type: "ElementType<{ href: string }>",
        defaultValue: "\"a\"",
        description: "The component for every link in the sidebar, such as your router's `Link`. It receives `href` and must pass its other props on."
      },
      {
        prop: "Sidebar onNavigate",
        type: "() => void",
        description: "Runs when a link is followed in this tab, such as to close the phone menu. A link opened in a new tab does not count."
      },
      {
        prop: "SidebarHeader / SidebarContent / SidebarFooter",
        type: "div",
        description: "The pinned top, the list that scrolls, and the pinned bottom. SidebarContent scrolls itself, not the page, to bring the current page into view."
      },
      {
        prop: "SidebarSection title",
        type: "ReactNode",
        description: "A heading above the list, which also names the list."
      },
      {
        prop: "SidebarSection action",
        type: "ReactNode",
        description: "Sits at the end of the title row, such as a button that adds to the list. Hidden while collapsed."
      },
      {
        prop: "SidebarItem href",
        type: "string",
        description: "The page this item loads. Every other anchor prop passes through."
      },
      {
        prop: "SidebarItem active",
        type: "boolean",
        defaultValue: "false",
        description: "Marks the page on screen: `aria-current=\"page\"`, a tint, and a 2px bar. The groups around it open by themselves."
      },
      {
        prop: "SidebarItem icon",
        type: "ReactNode",
        description: "A decorative 18px icon. Give every top-level item one if the sidebar collapses; without it the first letter stands in."
      },
      {
        prop: "SidebarItem badge",
        type: "ReactNode",
        description: "A number or short text drawn as a filled count, or your own Badge. A count of 0 is not shown."
      },
      {
        prop: "SidebarItem badgeLabel",
        type: "string",
        description: "What a screen reader hears instead of the badge, such as 3 unread."
      },
      {
        prop: "SidebarItem asChild",
        type: "boolean",
        defaultValue: "false",
        description: "Renders the child as the row: a router link that takes `to`, or a button. The child's content is the label."
      },
      {
        prop: "SidebarGroup label",
        type: "ReactNode",
        description: "The heading of the group. Required."
      },
      {
        prop: "SidebarGroup href",
        type: "string",
        description: "The group's own page. The label becomes a link, and a separate + or - button opens the group."
      },
      {
        prop: "SidebarGroup active",
        type: "boolean",
        defaultValue: "false",
        description: "Marks the group's own page as the page on screen. Needs `href`."
      },
      {
        prop: "SidebarGroup icon / count",
        type: "ReactNode / number | string",
        description: "A decorative 18px icon, and how many pages the group holds."
      },
      {
        prop: "SidebarGroup defaultOpen / open / onOpenChange",
        type: "boolean / boolean / (open: boolean) => void",
        defaultValue: "false / - / -",
        description: "Uncontrolled or controlled. A controlled group that receives the current page calls `onOpenChange(true)` and leaves the rest to you."
      }
    ],
    accessibility: [
      "A named `nav` of real links in lists, and each list is named by its section title or its group.",
      "The current page has `aria-current=\"page\"`, plus a bar beside the tint, so it is not shown by colour alone.",
      "Every link is a Tab stop. There is no arrow-key navigation, because these are links and not a menu or a tree widget.",
      "A group opens from a button with `aria-expanded` and `aria-controls`. With an `href` the link and the button are two controls, so opening the group never leaves the page.",
      "The pages of a closed group stay in the HTML. Crawlers can follow them, and browsers that support `hidden=\"until-found\"` open the group when find in page matches one.",
      "Counts are read after the label with a pause, as in Inbox, 3 unread. Say what the number means with `badgeLabel`.",
      "Collapsed, each label is still the accessible name of its link, and a tooltip shows it on hover and on focus.",
      "Rows are at least 32 pixels tall, and long labels wrap instead of being cut."
    ],
    keyboard: [
      {
        key: "Tab",
        action: "Moves to the next link or group button."
      },
      {
        key: "Enter",
        action: "Follows the link, or opens and closes the group."
      },
      {
        key: "Space",
        action: "Opens and closes the group."
      },
      {
        key: "Escape",
        action: "Closes the pages of a group that was opened from its icon, and returns to the icon."
      }
    ],
    related: [
      "sheet",
      "tab-nav",
      "breadcrumbs",
      "collapsible",
      "table-of-contents"
    ],
    note: "For a phone, put the same tree in a Sheet: `<SheetContent side=\"left\" padding=\"none\">` with a visually hidden SheetTitle, and `<Sidebar variant=\"plain\" className=\"w-full\">` inside it. The sidebar fills the height of its container and does not position itself, so place it with your layout, for example `sticky top-0 h-dvh`."
  },
  "task-progress": {
    api: [
      {
        prop: "title",
        type: "string",
        description: "The task, such as \"Compressing holiday.mp4\". Names the panel and the bar. Required."
      },
      {
        prop: "stage",
        type: "string",
        description: "What is happening now, such as \"Reading the file\"."
      },
      {
        prop: "value",
        type: "number | null",
        description: "Percent complete, from 0 to 100. Leave it out while it is not known, and the bar moves without a number. It is rounded down, so 100% only means finished."
      },
      {
        prop: "status",
        type: "\"running\" | \"done\" | \"error\" | \"cancelled\"",
        defaultValue: "\"running\"",
        description: "Sets the bar, the word in place of the stage, and which button shows."
      },
      {
        prop: "detail",
        type: "ReactNode",
        description: "Figures under the bar, such as \"12 of 40 files, about 2 minutes left\"."
      },
      {
        prop: "elapsed / formatElapsed",
        type: "number / (ms: number) => string",
        defaultValue: "undefined / \"1:05 elapsed\"",
        description: "Milliseconds since the task started, and how to write them. The panel does not keep time itself."
      },
      {
        prop: "error",
        type: "ReactNode",
        description: "Why the task failed. Shown and announced while status is error."
      },
      {
        prop: "onCancel / cancelLabel",
        type: "() => void / ReactNode",
        defaultValue: "undefined / \"Cancel\"",
        description: "Shows Cancel while the task is running."
      },
      {
        prop: "onRetry / retryLabel",
        type: "() => void / ReactNode",
        defaultValue: "undefined / \"Try again\"",
        description: "Shows Try again after the task failed or was cancelled."
      },
      {
        prop: "doneLabel / errorLabel / cancelledLabel",
        type: "string",
        defaultValue: "\"Done\" / \"Failed\" / \"Cancelled\"",
        description: "The word for each way a task ends, shown in place of the stage and announced."
      }
    ],
    accessibility: [
      "The panel is a group named by the title, and the bar has the same name, so two tasks on one page can be told apart.",
      "While the task runs, the stage and the percentage are announced in tens of percent, and at most once every three seconds.",
      "How the task ended is always announced, at once. The error is an alert. A task that had already ended when the page opened says nothing.",
      "The button that was pressed goes away when the status changes. Focus then moves to the panel, not to the button that took its place, so a second press of Enter never restarts a task you just cancelled.",
      "The ending is a word with an icon, never only a colour. A failed or cancelled bar stops where it was."
    ],
    keyboard: [
      {
        key: "Tab",
        action: "Focuses Cancel, or Try again after a stop."
      },
      {
        key: "Enter / Space",
        action: "Presses the focused button."
      }
    ],
    related: [
      "progress",
      "dropzone",
      "button"
    ],
    note: "It shows a job, it does not run one. Keep it mounted when the status changes, so the ending can be announced. Use Progress for a bar inside your own layout, and Spinner for a wait of a second or two."
  },
  "password-input": {
    api: [
      {
        prop: "showLabel / hideLabel",
        type: "string",
        defaultValue: "\"Show password\" / \"Hide password\"",
        description: "Accessible name of the button in each state. With several password fields in one form, name the field too, such as Show new password."
      },
      {
        prop: "size",
        type: "\"sm\" | \"default\" | \"lg\" | number",
        defaultValue: "\"default\"",
        description: "The height: 32, 36, or 40 pixels, as on Input. A number is the native size attribute."
      },
      {
        prop: "disabled",
        type: "boolean",
        defaultValue: "false",
        description: "Disables the field and its button."
      },
      {
        prop: "className",
        type: "string",
        description: "Styles the wrapper, so widths and margins keep the button in place."
      },
      {
        prop: "inputClassName",
        type: "string",
        description: "Styles the field itself, such as a monospace face."
      }
    ],
    accessibility: [
      "The button's name changes between Show password and Hide password. It has no `aria-pressed`, because a name and a pressed state that both change contradict each other.",
      "Label it like any input. Inside a Field, the label, hint, and error reach the input by themselves.",
      "Pressing the button with a mouse or a finger leaves focus and the caret in the field. With the keyboard, focus stays on the button.",
      "Paste and password managers work as usual. Set `autoComplete` to `current-password` or `new-password`, so the right one is offered.",
      "Submitting the form hides the password again. Spell check and automatic capitals are off, so a shown password is not sent to a spell-checking service or changed while typing."
    ],
    keyboard: [
      {
        key: "Tab",
        action: "Moves from the field to the button."
      },
      {
        key: "Space / Enter",
        action: "On the button, shows or hides the password."
      }
    ],
    related: [
      "input",
      "field",
      "input-group"
    ]
  },
};
