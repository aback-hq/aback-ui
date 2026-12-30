import type { ComponentType } from "react";

import { AccordionSingleExample } from "./accordion/single";
import { AccordionMultipleExample } from "./accordion/multiple";
import { AlertIconsExample } from "./alert/icons";
import { AlertWithActionExample } from "./alert/with-action";
import { AlertDismissibleExample } from "./alert/dismissible";
import { AlertDialogDestructiveExample } from "./alert-dialog/destructive";
import { AlertDialogUnsavedExample } from "./alert-dialog/unsaved-changes";
import { AvatarInitialsExample } from "./avatar/initials";
import { AvatarGroupExample } from "./avatar/group";
import { AvatarSizesExample } from "./avatar/sizes";
import { BadgeStatusDotsExample } from "./badge/status-dots";
import { BadgeCountExample } from "./badge/count";
import { BarListLinksExample } from "./bar-list/links";
import { BarListDurationsExample } from "./bar-list/durations";
import { BreadcrumbsRouterLinksExample } from "./breadcrumbs/router-links";
import { BreadcrumbsHomeIconExample } from "./breadcrumbs/home-icon";
import { ButtonLoadingExample } from "./button/loading";
import { ButtonAsLinkExample } from "./button/as-link";
import { ButtonIconOnlyExample } from "./button/icon-only";
import { ButtonSizesExample } from "./button/sizes";
import { CardWithActionExample } from "./card/with-action";
import { CardLinkExample } from "./card/link-card";
import { CardWithFooterExample } from "./card/with-footer";
import { CheckboxSelectAllExample } from "./checkbox/select-all";
import { CheckboxWithDescriptionExample } from "./checkbox/with-description";
import { CheckboxRequiredExample } from "./checkbox/required";
import { CodeBlockLongFileExample } from "./code-block/long-file";
import { CodeBlockPlainOutputExample } from "./code-block/plain-output";
import { ColumnChartStackedExample } from "./column-chart/stacked";
import { ColumnChartCurrencyExample } from "./column-chart/currency";
import { ComboboxMultipleExample } from "./combobox/multiple";
import { ComboboxGroupedExample } from "./combobox/grouped-with-icons";
import { ComboboxServerSearchExample } from "./combobox/server-search";
import { ComboboxClearableExample } from "./combobox/clearable";
import { CommandInlineExample } from "./command/inline-palette";
import { CommandDialogChoiceExample } from "./command/dialog-with-choice";
import { ConfirmDialogTypeExample } from "./confirm-dialog/type-to-confirm";
import { ConfirmDialogFailingExample } from "./confirm-dialog/failing-action";
import { ConfirmDialogStateExample } from "./confirm-dialog/opened-from-state";
import { CopyButtonWithLabelExample } from "./copy-button/with-label";
import { CopyButtonInFieldExample } from "./copy-button/in-a-field";
import { DatePickerRangeExample } from "./date-picker/range";
import { DatePickerMinMaxExample } from "./date-picker/min-and-max";
import { DatePickerFormExample } from "./date-picker/in-a-form";
import { DescriptionListReceiptExample } from "./description-list/receipt";
import { DescriptionListInCardExample } from "./description-list/in-a-card";
import { DialogControlledExample } from "./dialog/controlled";
import { DialogScrollingBodyExample } from "./dialog/scrolling-body";
import { DialogFormExample } from "./dialog/form";
import { DialogSizeExample } from "./dialog/size";
import { DropdownMenuChoicesExample } from "./dropdown-menu/checkbox-and-radio";
import { DropdownMenuDestructiveExample } from "./dropdown-menu/destructive-item";
import { DropdownMenuSubmenuExample } from "./dropdown-menu/submenu";
import { DropdownMenuUserExample } from "./dropdown-menu/user-menu";
import { DropzoneImagesExample } from "./dropzone/images";
import { DropzoneFormExample } from "./dropzone/in-a-form";
import { EmptyStateErrorExample } from "./empty-state/error-with-retry";
import { EmptyStateNoResultsExample } from "./empty-state/no-results";
import { FieldErrorExample } from "./field/error";
import { FieldSettingsRowExample } from "./field/settings-row";
import { FieldWrappedControlExample } from "./field/wrapped-control";
import { FieldOptionalExample } from "./field/optional";
import { InputSizesExample } from "./input/sizes";
import { InputWithErrorExample } from "./input/with-error";
import { InputFileExample } from "./input/file";
import { InputGroupCurrencyExample } from "./input-group/currency";
import { InputGroupSearchExample } from "./input-group/search-with-clear";
import { InputGroupPasswordExample } from "./input-group/show-password";
import { ItemLinkCardsExample } from "./item/link-cards";
import { ItemWithButtonExample } from "./item/with-button";
import { ListboxGroupedExample } from "./listbox/grouped";
import { ListboxInRowExample } from "./listbox/in-a-row";
import { PageHeaderAppPageExample } from "./page-header/app-page";
import { PageHeaderLandingExample } from "./page-header/landing-page";
import { PaginationLinksExample } from "./pagination/links";
import { PaginationManyPagesExample } from "./pagination/many-pages";
import { PopoverQuickFormExample } from "./popover/quick-form";
import { PopoverExplanationExample } from "./popover/explanation";
import { ProgressIndeterminateExample } from "./progress/indeterminate";
import { ProgressWithValueExample } from "./progress/with-value";
import { RadioGroupCardsExample } from "./radio-group/cards";
import { RadioGroupInlineExample } from "./radio-group/inline";
import { RelativeTimeLocalExample } from "./relative-time/local-time";
import { RelativeTimeDateOnlyExample } from "./relative-time/date-only";
import { SaveBarSettingsExample } from "./save-bar/settings-form";
import { SaveBarFailedExample } from "./save-bar/failed-save";
import { SectionHeadingLabelsExample } from "./section-heading/labels-a-section";
import { SectionHeadingWithActionExample } from "./section-heading/with-action";
import { SegmentedControlFilterExample } from "./segmented-control/filter-a-list";
import { SegmentedControlFormExample } from "./segmented-control/in-a-form";
import { SelectSizesExample } from "./select/sizes";
import { SelectWidthExample } from "./select/width";
import { SelectGroupedExample } from "./select/grouped";
import { SheetNavigationExample } from "./sheet/navigation";
import { SheetBottomExample } from "./sheet/bottom";
import { SkeletonCardExample } from "./skeleton/card";
import { SkeletonSwapExample } from "./skeleton/swap-for-content";
import { SliderRangeExample } from "./slider/range";
import { SliderSavesOnReleaseExample } from "./slider/saves-on-release";
import { StatTrendGridExample } from "./stat/trend-grid";
import { StatNeedsAttentionExample } from "./stat/needs-attention";
import { StepsHorizontalExample } from "./steps/horizontal";
import { StepsSetupGuideExample } from "./steps/setup-guide";
import { SwitchRevealsOptionsExample } from "./switch/reveals-options";
import { SwitchSavesOnChangeExample } from "./switch/saves-on-change";
import { TableNumericExample } from "./table/numeric-columns";
import { TableSelectableExample } from "./table/selectable-rows";
import { TableEmptyExample } from "./table/empty";
import { TabsWithIconsExample } from "./tabs/with-icons";
import { TabsControlledExample } from "./tabs/controlled";
import { TextareaCharacterCountExample } from "./textarea/character-count";
import { TextareaMonospaceExample } from "./textarea/monospace";
import { ToastUndoExample } from "./toast/undo";
import { ToastPromiseExample } from "./toast/promise";
import { ToastStaysOpenExample } from "./toast/stays-open";
import { ToggleGroupMultipleExample } from "./toggle-group/multiple";
import { ToggleGroupSizesExample } from "./toggle-group/sizes";
import { TooltipToolbarExample } from "./tooltip/toolbar";
import { TooltipSideExample } from "./tooltip/side";

export interface ExampleVariant {
  /** The file name under the component's folder, without the extension. */
  id: string;
  title: string;
  /** One sentence on when to use it. */
  description: string;
  Component: ComponentType;
}

/** Small examples of one task each, by component slug, in the order the page shows them. */
export const exampleVariants: Record<string, ExampleVariant[]> = {
  accordion: [
    {
      id: "single",
      title: "One open at a time",
      description: "Use it for a list of questions, where opening one answer closes the last.",
      Component: AccordionSingleExample,
    },
    {
      id: "multiple",
      title: "Several open at once",
      description: "Use it for filters or settings that people compare side by side.",
      Component: AccordionMultipleExample,
    },
  ],
  alert: [
    {
      id: "icons",
      title: "Variant icons",
      description: "Set icon to show the symbol that belongs to each variant.",
      Component: AlertIconsExample,
    },
    {
      id: "with-action",
      title: "With an action",
      description: "Use it when the reader can fix the problem from the message itself.",
      Component: AlertWithActionExample,
    },
    {
      id: "dismissible",
      title: "Dismissible",
      description: "Use it for news that people can close after reading.",
      Component: AlertDismissibleExample,
    },
  ],
  "alert-dialog": [
    {
      id: "destructive",
      title: "Destructive action",
      description: "Use the destructive variant when the action deletes something.",
      Component: AlertDialogDestructiveExample,
    },
    {
      id: "unsaved-changes",
      title: "Opened from state",
      description: "Use it to ask before throwing away work, without a trigger element.",
      Component: AlertDialogUnsavedExample,
    },
  ],
  avatar: [
    {
      id: "initials",
      title: "Initials from a name",
      description: "Pass a name or an email address and the fallback works out the initials.",
      Component: AvatarInitialsExample,
    },
    {
      id: "group",
      title: "Group with a count",
      description: "Use it to show who takes part when there is no room for every person.",
      Component: AvatarGroupExample,
    },
    {
      id: "sizes",
      title: "Sizes",
      description: "Pick a size that matches the text or the row next to it.",
      Component: AvatarSizesExample,
    },
  ],
  badge: [
    {
      id: "status-dots",
      title: "Status dots",
      description: "Use a dot in a list of states, with a word that says what each one means.",
      Component: BadgeStatusDotsExample,
    },
    {
      id: "count",
      title: "Count in a button",
      description: "Use it to show how many items are waiting behind a link or button.",
      Component: BadgeCountExample,
    },
  ],
  "bar-list": [
    {
      id: "links",
      title: "Rows that link",
      description: "Use it for a ranking where each row leads to its own page.",
      Component: BarListLinksExample,
    },
    {
      id: "durations",
      title: "Custom values and notes",
      description: "Format the values yourself when they are not plain counts.",
      Component: BarListDurationsExample,
    },
  ],
  breadcrumbs: [
    {
      id: "router-links",
      title: "Router links",
      description: "Pass your router's link component so moving up does not reload the app.",
      Component: BreadcrumbsRouterLinksExample,
    },
    {
      id: "home-icon",
      title: "Home icon",
      description: "Use an icon for the first step when the trail is long.",
      Component: BreadcrumbsHomeIconExample,
    },
  ],
  button: [
    {
      id: "loading",
      title: "Loading state",
      description: "Use it while a request runs, so a second click does nothing.",
      Component: ButtonLoadingExample,
    },
    {
      id: "as-link",
      title: "As a link",
      description: "Use asChild when the button goes to another page.",
      Component: ButtonAsLinkExample,
    },
    {
      id: "icon-only",
      title: "Icon only",
      description: "Use it in tight rows, and always give each button a name.",
      Component: ButtonIconOnlyExample,
    },
    {
      id: "sizes",
      title: "Sizes",
      description: "Use small sizes in toolbars and tables, and the largest on landing pages.",
      Component: ButtonSizesExample,
    },
  ],
  card: [
    {
      id: "with-action",
      title: "Header action",
      description: "Use CardAction for one control that belongs to the whole card.",
      Component: CardWithActionExample,
    },
    {
      id: "link-card",
      title: "Link card",
      description: "Use it when the whole card leads to one page.",
      Component: CardLinkExample,
    },
    {
      id: "with-footer",
      title: "Footer button",
      description: "Use it for a plan or an offer that ends in one clear step.",
      Component: CardWithFooterExample,
    },
  ],
  checkbox: [
    {
      id: "select-all",
      title: "Select all",
      description: "Use the indeterminate state when only some of the options are chosen.",
      Component: CheckboxSelectAllExample,
    },
    {
      id: "with-description",
      title: "With a description",
      description: "Use it for one option that needs a line of explanation.",
      Component: CheckboxWithDescriptionExample,
    },
    {
      id: "required",
      title: "Required confirmation",
      description: "Use it when people must agree before they can continue.",
      Component: CheckboxRequiredExample,
    },
  ],
  "code-block": [
    {
      id: "long-file",
      title: "Long file",
      description: "Use line numbers and a height limit so a long file does not fill the page.",
      Component: CodeBlockLongFileExample,
    },
    {
      id: "plain-output",
      title: "Plain output",
      description: "Leave out the header and the copy button for text that nobody needs to copy.",
      Component: CodeBlockPlainOutputExample,
    },
  ],
  "column-chart": [
    {
      id: "stacked",
      title: "Stacked series",
      description: "Use it to show how parts add up to a total over time.",
      Component: ColumnChartStackedExample,
    },
    {
      id: "currency",
      title: "Currency values",
      description: "Format the values and the axis when the numbers are not plain counts.",
      Component: ColumnChartCurrencyExample,
    },
  ],
  combobox: [
    {
      id: "multiple",
      title: "Multiple choices",
      description: "Use it for labels or people, where any number can be chosen.",
      Component: ComboboxMultipleExample,
    },
    {
      id: "grouped-with-icons",
      title: "Groups and icons",
      description: "Use it when a long list falls into a few clear kinds.",
      Component: ComboboxGroupedExample,
    },
    {
      id: "server-search",
      title: "Server search",
      description: "Use it when the list is too long to load at once.",
      Component: ComboboxServerSearchExample,
    },
    {
      id: "clearable",
      title: "Clearable",
      description: "Use it for an optional field that people may want to empty again.",
      Component: ComboboxClearableExample,
    },
  ],
  command: [
    {
      id: "inline-palette",
      title: "Inline palette",
      description: "Use it when the list of commands is part of the page.",
      Component: CommandInlineExample,
    },
    {
      id: "dialog-with-choice",
      title: "Pick from a dialog",
      description: "Use it to switch between many items without leaving the page.",
      Component: CommandDialogChoiceExample,
    },
  ],
  "confirm-dialog": [
    {
      id: "type-to-confirm",
      title: "Type to confirm",
      description: "Use it for a deletion that nobody can undo.",
      Component: ConfirmDialogTypeExample,
    },
    {
      id: "failing-action",
      title: "Failed action",
      description: "Throw an error in onConfirm to show its message and keep the dialog open.",
      Component: ConfirmDialogFailingExample,
    },
    {
      id: "opened-from-state",
      title: "One dialog for a list",
      description: "Use one dialog for every row, opened from state.",
      Component: ConfirmDialogStateExample,
    },
  ],
  "copy-button": [
    {
      id: "with-label",
      title: "With a label",
      description: "Use it when copying is the main thing to do.",
      Component: CopyButtonWithLabelExample,
    },
    {
      id: "in-a-field",
      title: "Inside a field",
      description: "Use it beside a read-only value such as an address or a key.",
      Component: CopyButtonInFieldExample,
    },
  ],
  "date-picker": [
    {
      id: "range",
      title: "Date range",
      description: "Use it for reports and bookings that need a first and a last day.",
      Component: DatePickerRangeExample,
    },
    {
      id: "min-and-max",
      title: "Earliest and latest date",
      description: "Use it when only some days can be chosen.",
      Component: DatePickerMinMaxExample,
    },
    {
      id: "in-a-form",
      title: "In a form",
      description: "Set a name to submit the date as year, month, and day.",
      Component: DatePickerFormExample,
    },
  ],
  "description-list": [
    {
      id: "receipt",
      title: "Receipt with a total",
      description: "Use the emphasis row for the sum at the end.",
      Component: DescriptionListReceiptExample,
    },
    {
      id: "in-a-card",
      title: "Inside a card",
      description: "Turn the border off when the card already draws one.",
      Component: DescriptionListInCardExample,
    },
  ],
  dialog: [
    {
      id: "controlled",
      title: "Controlled from state",
      description: "Use it when something other than a trigger opens the dialog.",
      Component: DialogControlledExample,
    },
    {
      id: "scrolling-body",
      title: "Scrolling body",
      description: "Use DialogBody to keep the title and the buttons in view.",
      Component: DialogScrollingBodyExample,
    },
    {
      id: "form",
      title: "Form in a dialog",
      description: "Use it for a short edit that closes when it is submitted.",
      Component: DialogFormExample,
    },
    {
      id: "size",
      title: "Sizes",
      description: "Use a small dialog for a question and a large one for a table or a preview.",
      Component: DialogSizeExample,
    },
  ],
  "dropdown-menu": [
    {
      id: "checkbox-and-radio",
      title: "Checkbox and radio items",
      description: "Use them for view settings that people switch on and off.",
      Component: DropdownMenuChoicesExample,
    },
    {
      id: "destructive-item",
      title: "Destructive item",
      description: "Use a separate red item that asks before it deletes.",
      Component: DropdownMenuDestructiveExample,
    },
    {
      id: "submenu",
      title: "Submenu",
      description: "Use it when one action needs a choice from a short list.",
      Component: DropdownMenuSubmenuExample,
    },
    {
      id: "user-menu",
      title: "User menu",
      description: "Use it in the header for the signed-in person.",
      Component: DropdownMenuUserExample,
    },
  ],
  dropzone: [
    {
      id: "images",
      title: "Images with a size limit",
      description: "Use it to accept dropped or pasted images and explain each refused file.",
      Component: DropzoneImagesExample,
    },
    {
      id: "in-a-form",
      title: "In a form",
      description: "Give the input a name to send the file with a native form.",
      Component: DropzoneFormExample,
    },
  ],
  "empty-state": [
    {
      id: "error-with-retry",
      title: "Error with a retry",
      description: "Use it when a page or panel could not load.",
      Component: EmptyStateErrorExample,
    },
    {
      id: "no-results",
      title: "No search results",
      description: "Use it when a search finds nothing, with a way back to the full list.",
      Component: EmptyStateNoResultsExample,
    },
  ],
  field: [
    {
      id: "error",
      title: "Error on submit",
      description: "Use it to show what is wrong next to the control after a failed submit.",
      Component: FieldErrorExample,
    },
    {
      id: "settings-row",
      title: "Settings row",
      description: "Use it for a list of settings with the switch on the right.",
      Component: FieldSettingsRowExample,
    },
    {
      id: "wrapped-control",
      title: "Wrapped control",
      description: "Pass a function when the control sits inside another element.",
      Component: FieldWrappedControlExample,
    },
    {
      id: "optional",
      title: "Optional mark",
      description: "Use the action slot to mark the few fields that people can skip.",
      Component: FieldOptionalExample,
    },
  ],
  input: [
    {
      id: "sizes",
      title: "Sizes",
      description: "Use the small size in toolbars and the large one in short sign-up forms.",
      Component: InputSizesExample,
    },
    {
      id: "with-error",
      title: "With an error",
      description: "Use Field to connect the message to the input.",
      Component: InputWithErrorExample,
    },
    {
      id: "file",
      title: "File input",
      description: "Use it for one simple upload, where a drop area would be too much.",
      Component: InputFileExample,
    },
  ],
  "input-group": [
    {
      id: "currency",
      title: "Currency",
      description: "Use text segments for a symbol before the amount and a unit after it.",
      Component: InputGroupCurrencyExample,
    },
    {
      id: "search-with-clear",
      title: "Search with a clear button",
      description: "Use it for a search field that people empty often.",
      Component: InputGroupSearchExample,
    },
    {
      id: "show-password",
      title: "Show password",
      description: "Use it to let people check a password as they type.",
      Component: InputGroupPasswordExample,
    },
  ],
  item: [
    {
      id: "link-cards",
      title: "Link cards",
      description: "Use it for a short list of places to go next.",
      Component: ItemLinkCardsExample,
    },
    {
      id: "with-button",
      title: "With a button",
      description: "Use it for a connection or a setting with one action.",
      Component: ItemWithButtonExample,
    },
  ],
  listbox: [
    {
      id: "grouped",
      title: "Grouped options",
      description: "Use it when a short list falls into a few named groups.",
      Component: ListboxGroupedExample,
    },
    {
      id: "in-a-row",
      title: "In a row",
      description: "Use the small size for a choice inside a table or a list.",
      Component: ListboxInRowExample,
    },
  ],
  "page-header": [
    {
      id: "app-page",
      title: "App page",
      description: "Use it at the top of an app page, with the actions beside the title.",
      Component: PageHeaderAppPageExample,
    },
    {
      id: "landing-page",
      title: "Landing page",
      description: "Use the large size for the first thing a visitor reads.",
      Component: PageHeaderLandingExample,
    },
  ],
  pagination: [
    {
      id: "links",
      title: "Links",
      description: "Use it when every page of results has its own address.",
      Component: PaginationLinksExample,
    },
    {
      id: "many-pages",
      title: "Many pages",
      description: "Show more neighbors and rename the ends for a long list.",
      Component: PaginationManyPagesExample,
    },
  ],
  popover: [
    {
      id: "quick-form",
      title: "Quick form",
      description: "Use it to change one value without leaving the page.",
      Component: PopoverQuickFormExample,
    },
    {
      id: "explanation",
      title: "Explanation",
      description: "Use it for help that is too long for a tooltip.",
      Component: PopoverExplanationExample,
    },
  ],
  progress: [
    {
      id: "indeterminate",
      title: "Unknown length",
      description: "Use it when you cannot tell how long the work will take.",
      Component: ProgressIndeterminateExample,
    },
    {
      id: "with-value",
      title: "With a value",
      description: "Use it when you know how many steps are done.",
      Component: ProgressWithValueExample,
    },
  ],
  "radio-group": [
    {
      id: "cards",
      title: "Cards",
      description: "Use it when each choice needs a line of detail.",
      Component: RadioGroupCardsExample,
    },
    {
      id: "inline",
      title: "In one row",
      description: "Use it for two or three short choices.",
      Component: RadioGroupInlineExample,
    },
  ],
  "relative-time": [
    {
      id: "local-time",
      title: "Local date and time",
      description: "Use LocalTime to show an event in the visitor's own time zone.",
      Component: RelativeTimeLocalExample,
    },
    {
      id: "date-only",
      title: "Date only",
      description: "Fix the time zone when the day must be the same for everyone.",
      Component: RelativeTimeDateOnlyExample,
    },
  ],
  "save-bar": [
    {
      id: "settings-form",
      title: "Settings form",
      description: "Use it on a long form, where the save button could be out of view.",
      Component: SaveBarSettingsExample,
    },
    {
      id: "failed-save",
      title: "Failed save",
      description: "Pass an error to keep the bar open and say what went wrong.",
      Component: SaveBarFailedExample,
    },
  ],
  "section-heading": [
    {
      id: "labels-a-section",
      title: "Names a section",
      description: "Set headingId so the section takes its name from the title.",
      Component: SectionHeadingLabelsExample,
    },
    {
      id: "with-action",
      title: "With an action",
      description: "Use it when the section has a page of its own.",
      Component: SectionHeadingWithActionExample,
    },
  ],
  "segmented-control": [
    {
      id: "filter-a-list",
      title: "Filter a list",
      description: "Use it to switch between two to five views of the same items.",
      Component: SegmentedControlFilterExample,
    },
    {
      id: "in-a-form",
      title: "In a form",
      description: "Set a name to submit the choice with a native form.",
      Component: SegmentedControlFormExample,
    },
  ],
  select: [
    {
      id: "sizes",
      title: "Sizes",
      description: "Use the small size in toolbars and table footers.",
      Component: SelectSizesExample,
    },
    {
      id: "width",
      title: "Fixed width",
      description: "Set the width with containerClassName, so the arrow stays in place.",
      Component: SelectWidthExample,
    },
    {
      id: "grouped",
      title: "Grouped options",
      description: "Use option groups when a long list has clear sections.",
      Component: SelectGroupedExample,
    },
  ],
  sheet: [
    {
      id: "navigation",
      title: "Navigation",
      description: "Use padding none for a menu whose rows run to the edges.",
      Component: SheetNavigationExample,
    },
    {
      id: "bottom",
      title: "Bottom sheet",
      description: "Use it on phones for a short list of choices.",
      Component: SheetBottomExample,
    },
  ],
  skeleton: [
    {
      id: "card",
      title: "Card placeholder",
      description: "Match the shape of the real card, so the page does not jump.",
      Component: SkeletonCardExample,
    },
    {
      id: "swap-for-content",
      title: "Swap for content",
      description: "Keep the frame the same size when the content arrives.",
      Component: SkeletonSwapExample,
    },
  ],
  slider: [
    {
      id: "range",
      title: "Range",
      description: "Use two thumbs for a lowest and a highest value, each with its own name.",
      Component: SliderRangeExample,
    },
    {
      id: "saves-on-release",
      title: "Save on release",
      description: "Use onValueCommit to save once, not on every step of a drag.",
      Component: SliderSavesOnReleaseExample,
    },
  ],
  stat: [
    {
      id: "trend-grid",
      title: "Trends in a joined grid",
      description: "Use it for a row of figures that people compare with last month.",
      Component: StatTrendGridExample,
    },
    {
      id: "needs-attention",
      title: "Needs attention",
      description: "Use emphasis for the one figure that people have to act on.",
      Component: StatNeedsAttentionExample,
    },
  ],
  steps: [
    {
      id: "horizontal",
      title: "Horizontal progress",
      description: "Use it at the top of a checkout or a form with several pages.",
      Component: StepsHorizontalExample,
    },
    {
      id: "setup-guide",
      title: "Setup guide",
      description: "Use it for instructions that people follow in order.",
      Component: StepsSetupGuideExample,
    },
  ],
  switch: [
    {
      id: "reveals-options",
      title: "Reveals more options",
      description: "Use it when a setting has details that only matter while it is on.",
      Component: SwitchRevealsOptionsExample,
    },
    {
      id: "saves-on-change",
      title: "Saves on change",
      description: "Use it for a setting that saves at once, and say when it is saved.",
      Component: SwitchSavesOnChangeExample,
    },
  ],
  table: [
    {
      id: "numeric-columns",
      title: "Numeric columns",
      description: "Set numeric on the heading and its cells so the digits line up.",
      Component: TableNumericExample,
    },
    {
      id: "selectable-rows",
      title: "Selectable rows",
      description: "Use it when people act on several rows at once.",
      Component: TableSelectableExample,
    },
    {
      id: "empty",
      title: "Empty table",
      description: "Keep the headings and explain what will appear below them.",
      Component: TableEmptyExample,
    },
  ],
  tabs: [
    {
      id: "with-icons",
      title: "With icons",
      description: "Use icons to make a few tabs easier to tell apart.",
      Component: TabsWithIconsExample,
    },
    {
      id: "controlled",
      title: "Controlled from state",
      description: "Use it when a button in one tab leads to the next.",
      Component: TabsControlledExample,
    },
  ],
  textarea: [
    {
      id: "character-count",
      title: "Character count",
      description: "Use it when the text has a limit, and let people go over it while they edit.",
      Component: TextareaCharacterCountExample,
    },
    {
      id: "monospace",
      title: "One value per line",
      description: "Use it for lists of domains, keys, or codes.",
      Component: TextareaMonospaceExample,
    },
  ],
  toast: [
    {
      id: "undo",
      title: "Undo",
      description: "Use it after an action that people may want to take back.",
      Component: ToastUndoExample,
    },
    {
      id: "promise",
      title: "Follows a request",
      description: "Use it for work that goes on while people do something else.",
      Component: ToastPromiseExample,
    },
    {
      id: "stays-open",
      title: "Stays open",
      description: "Use it when the message has an action that people need time to choose.",
      Component: ToastStaysOpenExample,
    },
  ],
  "toggle-group": [
    {
      id: "multiple",
      title: "Multiple choices",
      description: "Use it for options that can be on together, such as text styles.",
      Component: ToggleGroupMultipleExample,
    },
    {
      id: "sizes",
      title: "Sizes",
      description: "Match the size of the buttons and fields in the same row.",
      Component: ToggleGroupSizesExample,
    },
  ],
  tooltip: [
    {
      id: "toolbar",
      title: "Toolbar",
      description: "Use one TooltipProvider so the next tooltip opens at once.",
      Component: TooltipToolbarExample,
    },
    {
      id: "side",
      title: "Side and extra detail",
      description: "Use it to add a short fact to a button that already has a label.",
      Component: TooltipSideExample,
    },
  ],
};
