# Changelog

All notable changes are recorded here. The project is pre-1.0; minor versions may include API changes with migration notes.

## 0.8.1 - December 2026

Two small fixes. Nothing is removed and no API changes: update `@aback-ui/ui` and `@aback-ui/tokens` together.

### Changed

- **No ring pops up around a text field.** Browsers treat a click in a text field as keyboard focus, so `Input`, `Textarea`, `InputGroup`, `Select`, and everything built on them drew a blue ring on every click. The field's own border turns blue instead, and `Combobox` matches. Buttons, links, and checkboxes keep their ring for keyboard use, and Windows contrast themes keep their outline. If you copied these components, run `npx aback-ui@latest diff input textarea input-group select combobox theme` to see the change.

### Fixed

- **Two scrolling tables on one page no longer share a name.** A `Table` that scrolls sideways is a named region. Without a label or a caption every one was called "Table"; now the name comes from its first three column headers, such as "Table: Event, Time, Partner". A caption or an `aria-label` is still better.

## 0.8.0 - December 2026

A full audit of the library, the command line, and the website against the Aback products that use them. It fixes the bugs the audit found, adds eight components that several products had each written for themselves, and gives the documentation focused examples, pictures, and a better search. Nothing is removed. Read "Upgrading" first if you copied components with the CLI.

### Upgrading

- **Copied components need the new theme file.** Overlay animations, chart colours, and the clearer dark highlight live in `styles/aback.css`. Run `npx aback-ui@latest diff theme` to see the change, then `npx aback-ui@latest add theme --overwrite`. With the old file everything still works, without the animations. The npm package needs nothing: update `@aback-ui/ui` and `@aback-ui/tokens` together.
- **`tw-animate-css` is no longer needed.** Before, Dialog, Sheet, menus, and the other overlays only animated in projects that happened to install it. Remove it unless you use its classes yourself.
- **`Combobox`'s trigger has the role `combobox`**, not `button`, so its value is read out with its label. Tests that find it by role need the new one.
- **`Table`, `CodeBlock`, and `ScrollArea` are Tab stops only while they scroll.** Before, every table on a page added one. Pass `containerProps={{ tabIndex: 0 }}` to a Table to keep the old behaviour.
- **`Pagination`'s Previous and Next stay buttons at the ends**, marked `aria-disabled`, so focus is not lost on the last page.
- **`DropdownMenuLabel` is no longer in capitals.** Labels are often names or email addresses.
- **`aback-ui init` needs React 19**, and `aback-ui doctor` fails without it. The components never worked on React 18; now the CLI says so.

### Added

- `Sidebar`: navigation for apps and documentation, with sections, collapsible groups that open for the current page, badges, a pinned footer, and an icon-only mode. The same tree works inside a Sheet on a phone.
- `FilterChips`: one or several filters with counts, wrapping or on one scrolling row.
- `FormDialog`: a dialog around a real form. It waits for an async `onSubmit`, shows what it throws, stays open on `false`, and can ask before unsaved text is lost.
- `PasswordInput`: an input with a show and hide button that keeps the cursor where it was.
- `FileList`: files with size, progress, errors, retry, remove, and reordering. Focus follows the row you move or the one after the row you remove.
- `TaskProgress`: the state of a long job, with its stage, percentage, and cancel. Screen readers hear it every few seconds, not on every tick.
- `LineChart` and `Sparkline`: lines over time, read with the arrow keys, with gaps for missing values and every number in a table.
- `NavProgress`: a thin bar for slow route changes. Fast ones show nothing.
- `Combobox`: several choices with `multiple`, `defaultValue`, groups, icons, a clear button, `loading`, and server results through `onSearchChange` and `shouldFilter`.
- Single-component imports from the npm package: `import { Button } from "@aback-ui/ui/button"`.
- `DialogBody` and `SheetBody`, the part that scrolls while the header and footer stay. `DialogContent` takes a `size`; `SheetContent` takes `padding="none"`; both take a `closeLabel`.
- `TooltipProvider`, so a toolbar's tooltips share one delay. `LocalTime` shows a date in the visitor's own time zone without a hydration mismatch, and `useHydrated` is exported beside it.
- `size` on `Input`, `Select`, and `Combobox`; `Button size="xl"`; `icon` on `Alert`; `size` and `actionsPlacement` on `PageHeader`; `name` on `AvatarFallback`, which writes the initials; `decorative` on `Spinner`; `numeric` on table cells; `controlPosition` on `Field`; `thumbLabels` on `Slider`; `paste` on `Dropzone`; `clearLabel`, `required`, and `resetOnSelect` on the date pickers; `labels` on `ShareButtons`; `linkComponent` on `Breadcrumbs`, `Pagination`, and `BarList`, for your router's link.
- Theme tokens: `--sidebar`, `--chart-1` to `--chart-5`, `--shadow-card`, `--shadow-lift`, scrollbar colours, and the overlay animations.
- Windows contrast themes keep their focus rings and selected states. They were invisible, because both are drawn with shadows and backgrounds that those themes remove.

### Fixed in overlays

- Dialog, Sheet, and Alert Dialog give focus back to whatever opened them when they are opened from state rather than a trigger, or from a menu item. It used to fall to the top of the page.
- Submitting a form inside a dialog no longer submits the form the dialog was rendered in.
- A highlighted menu row is visible in dark mode, where it was almost the same colour as the menu.
- Long text in a dialog, popover, or select wraps or truncates instead of pushing the panel wider than a phone.

### Fixed in forms

- `Field` names radio groups, sliders, dropzones, and comboboxes, which an HTML label cannot.
- `Slider` draws one thumb per value, so a range has two, and an `aria-label` reaches the thumb.
- A range picker starts a new range after a finished one. The date pickers say the chosen date, and a date that cannot be cleared stays when it is pressed again.
- Inputs use 16px text on touch screens, so iOS does not zoom the page. Checkbox and switch outlines pass 3:1.
- A disabled or loading `Button asChild` cannot be clicked. A Dropzone with a `name` submits its files.
- `Rating` clears at once and follows a form reset. An indeterminate checkbox shows a dash. `ToggleGroup` passes its size and variant to its items.
- `SaveBar` announces a save when the form becomes clean a moment after the request ends.

### Fixed elsewhere

- `Countdown` starts on its full length and finishes on time. It was a second off at both ends.
- `Progress` without a value shows a moving bar instead of an empty track.
- `RelativeTime` no longer puts something new in the future, and the date pickers and times do not cause hydration mismatches.
- `ThemeToggle` follows other tabs that clear their storage. `CopyButton`'s fallback works inside a dialog.
- `SearchTrigger` accepts a ref without losing its shortcut, and ignores the shortcut while a dialog is open.
- Blocks: `pricing` shows $9.50 rather than $10; `sign-in`, `newsletter`, and `contact-form` keep text that was typed before the page became interactive; `cookie-consent` closes where storage is blocked; `users-table` only says "Copied" when it did.
- The npm package no longer ships source maps that point at files it does not contain.

### Fixed in the command line

- Imports in copied files follow the aliases in `aback-ui.json`. Projects with their own aliases got files that could not find each other.
- `--dry-run=true` is a dry run. It used to write the files. A mistyped option stops the command instead of being ignored.
- In a workspace, the package manager is read from the parent folder's lockfile or `packageManager` field. Installing on Windows starts the package manager through its shell.
- `init` reads `tsconfig.app.json`, so Vite projects get their real alias, and finds a theme that is imported through another file.
- `diff --all` compares what is installed, and Windows line endings no longer count as changes.
- An unknown name gets a suggestion, and `list` finds items by their other names: `modal` is Dialog, `drawer` is Sheet.
- npm dependencies in a registry item must be plain package names with an optional version. A mirror's item cannot add an option or a command.

### Website

- Component pages have focused examples, each with its own code, below the full one.
- The catalogue shows a picture of every component, rendered from the component itself, and filters with counts. Block pictures have no empty space.
- Search finds components by their other names and props, forgives a typo, shows recent pages, and loads its index only when it opens.
- Every page has a Markdown copy: add `.md` to its address.
- The sidebar groups fold, with the current one open.
- While the site documents a version that npm does not have yet, it says so.

## 0.7.0 - November 2026

Four new components for dashboards, settings, and destructive actions (`ColumnChart`, `BarList`, `ConfirmDialog`, `SaveBar`), joined card grids, and the stage and inverse surfaces from the Aback Sign hero as theme tokens. Nothing is removed or renamed. The one visible change on upgrade is `StatGrid joined`, whose cells now share single borders; see "Changed".

### Added

- `Grid joined`: the cells sit with no gap and neighbours share one 1px border, after the Aback Tools card grids (DESIGN.md 6.8). Each cell is pulled up and left by a pixel, and a hovered or focused cell comes to the front so its border shows on all four sides. Unlike a `gap-px` grid over a grey background, a short last row ends where its cells end.
- `ColumnChart`: columns over a period, single or stacked by `series`, with a y-axis of round ticks. The plot takes focus, and the arrow keys (Home, End, Escape) read one column at a time through a live tooltip; hover and tap do the same. Every value is also in a real table under "View as table", and an all-zero period shows an empty state.
- `BarList`: ranked horizontal bars with each value and its share of the total written beside it. Rows can be links; the bars are decoration and hidden from assistive technology.
- `ConfirmDialog`: an Alert Dialog for destructive or consequential actions. `confirmText` makes the person type a name before the action unlocks; `onConfirm` can be async, cannot be dismissed while it runs, keeps the dialog open on `false`, and shows a thrown error inside the dialog. Typed text and errors reset each time it opens.
- `SaveBar` and `useBeforeUnload`: a sticky bar for unsaved changes with Save and Discard, a busy state, an error, and a polite status that announces unsaved changes and a clean save. It asks before a reload or a closed tab while dirty; in-app navigation stays with your router.
- Stage and inverse colour tokens, from the Aback Sign hero: `--stage`, `--stage-foreground`, `--stage-muted`, and `--stage-line` for the one blue panel a marketing page may carry, and `--inverse`, `--inverse-foreground`, `--inverse-muted`, `--inverse-border`, and `--inverse-card` for its one dark band, each with light and dark values and a `bg-stage` / `bg-inverse` style utility. Inside either surface `--focus-ring` turns pale, because the action blue would not show on them.

### Changed

- `StatGrid joined` uses the joined recipe instead of `gap-px` over a border-coloured background, and keeps each Stat's own border, so a tone border (success, warning) shows on every side.
- The `search-hero` block's category tiles, the `not-found` block's destinations, and the `feature-grid` block's cells are joined grids.

### Fixed

- `InputGroup` is marked `"use client"`. It attaches a mouse handler, so rendering it from a React Server Component failed with "Event handlers cannot be passed to Client Component props".
- An `Alert` whose `AlertTitle` and `AlertDescription` are written straight inside it, with no wrapping `div`, stacks the title over the description beside the icon. Before, the two sat side by side.

### Website

- abackui.com loads Google Tag Manager (container `GTM-54WS83PN`) on every page, at the owner's request. The colour converter's note now says only that the colours you enter are not sent anywhere.
- The home page opens with the Aback Sign hero: a blue stage with the headline, the two actions, and three facts, beside a scene built from real Aback UI components (a team table, the terminal that added Dialog, and the dialog in use). A proof strip follows, then a "Find a component" section with the search field, popular links, and the category tiles, now joined.
- Card grids across the site are joined: the home page's categories and products, the component catalogue, Related and Used in, the guide pagers and link cards, Built with, the blog's related posts, and the 404 page.
- On phones, component pages and the catalogue no longer scroll sideways. The "Used in" badge is now a count that links to the product list, and the catalogue's and the docs introduction's grids can shrink below their content.
- Aback Sign joins the products, from the components it imports from npm. Dronacharya is shown again after its redesign, with an updated description. Aback PDF and Aback Images joined the Built with page, the home page, and the "Used in" labels earlier in this cycle, and the footer lists every product.
- The logo's "UI" uses the muted text colour, which passes AA contrast in light mode (it was 55% of the foreground).
- The theming guide's `styles/aback.css` example, the web app manifest's background, and the social cards use the 0.6.0 colours: a `#f9fafb` light canvas and a true black dark one.
- The website builds with Next.js 16.4.6. 16.4.2 has a security advisory, and Next.js now refuses to finish a build on it.
- The logo takes you to the top of the home page: on the home page it scrolls back up, and from any other page the home page opens at the top instead of at the old scroll position.
- The header's navigation uses the Aback PDF style: each link is a 36px box with an icon on wide screens, and the current section is tinted as a whole instead of underlined. Its label uses the link blue, which keeps 4.5:1 on the tint.

## 0.6.0 - November 2026

The Aback theme moves to the look of the Aback Tools interface revamp, and abackui.com is restyled to match. Token names are unchanged; their values change, so every component looks different after upgrading. See "Upgrading" below.

### Changed

- `--primary` is Aback Blue: `#007bc4` with white text in light (4.5:1), `#3bb7f7` with near-black text in dark. The default Button, checked Checkbox and Switch, the selected Toggle Group item, and anything else on `bg-primary` turn blue. Before, they were neutral ink.
- The light theme has a faint cool canvas, `#f9fafb`, with white cards, deep slate text (`#131824`), and cool greys for muted surfaces, borders, and inputs.
- The dark theme is true black with neutral greys: a `#000000` page, `#0f0f11` cards, `#18181b` popovers and muted surfaces, and solid `#27272a` hairlines instead of translucent white.
- `--accent` is a faint blue hover fill (`#e9f1f8`, dark `#1f1f23`), and `--ring` follows the blue.
- Scrollbars use cool greys on a transparent track, and the thumb is square.
- DESIGN.md records the new values and the owner decision, and AGENTS.md's brand rule now says the default action is Aback Blue.
- The theme generator on /themes also sets `--primary` and `--primary-foreground`, and checks roles against the new canvas and card.
- abackui.com: the home page opens with a centred hero (one large search field built from Search Trigger, popular links, and the install command) over a faint streak of the action blue, then category tiles in their own colours. The header is translucent with underlined navigation, the theme switch uses the reveal, and the logo uses the Aback Tools lockup.

### Upgrading

Nothing to rename. If your product relied on neutral ink buttons, set `--primary` and `--primary-foreground` back in your own stylesheet after the theme import:

```css
:root { --primary: #171717; --primary-foreground: #fafafa; }
.dark { --primary: #e5e5e5; --primary-foreground: #171717; }
```

The same works for any other role you want to keep.

## 0.5.0 - November 2026

Search Trigger, an accent colour for Item, a reveal transition for Theme Toggle, and the Search hero block, drawn from the Aback Tools interface revamp; plus `defaultTheme` for ThemeScript. Every change is additive: no prop, export, token, or registry name was removed or renamed. See `docs/provenance.md` for the source patterns.

### Added

- `SearchTrigger`: a button drawn as a search field that opens your search, with a ⌘K or Ctrl+K shortcut it binds itself and labels for the visitor's keyboard. From the Aback Tools search bar.
- `Item` takes `accent`, any CSS colour, for the media icon and chip and the hover border and wash, so each category can keep its own colour. The title stays in the text colour. From the Aback Tools tool cards.
- `ThemeToggle` takes `transition="reveal"`, which grows the new theme from the button in a circle through the View Transitions API. It switches at once under reduced motion and in browsers without the API. From the Aback Tools theme switch.
- The Search hero block: an h1, one large search field with a search dialog that lists popular items before anything is typed, quick links, and a grid of category cards. From the Aback Tools home page.
- `ThemeScript` takes `defaultTheme`: `"light"`, `"dark"`, or `"system"`, the default. It decides the theme for a visitor who has not chosen one. The script marks it on `<html data-default-theme>`, so `ThemeToggle` and `useTheme` on the same page keep it, and do not switch when the operating system's setting changes. A stored choice still wins. Without the option, the script is unchanged.

### Changed

- abackui.com starts in the light theme. A visitor who picks dark keeps it, and the toggle still switches.
- The tagline is now "The building blocks for serious applications.", on the home page, in the site description, on the social card, and in the README.
- The default social image is the generated home card. The old static one still said 24 components, two products, and "shadcn registry".
- The closing "Start with one component" band is one flat brand-blue tint. The hero's gradient, made for a tall section, left a patch of glow and a fade to white across the short band.
- The home page's blue backdrop no longer has a grid over it. DESIGN.md keeps grid backgrounds for marketing art, and the wash and glows carry the blue on their own.
- Every page's tab title leads with its own name, such as "Countdown component for React | Aback UI" instead of "React Countdown component | Aback UI", so a row of tabs can be told apart. Titles that already name Aback UI, such as "Built with Aback UI", no longer repeat it, and a route test keeps titles from starting with a generic word. The home page's title follows the Aback product pattern, brand first: "Aback UI | React Components for Serious Applications".

### Removed

- Stable and Beta labels. Every component and block meets the same bar, so the catalogue, component pages, block pages, `llms.txt`, and FAQ no longer split them. Registry items no longer carry `meta.status`, and `aback-ui view` no longer prints a Status line. Nothing read the field to change behaviour.

### Fixed

- The 404 page's tab showed the site slogan. It now reads "Page not found | Aback UI" and is marked noindex.

## 0.4.0 - November 2026

Six components drawn from patterns in Aback Chess, Aback Group, and Dronacharya, and two more Aback products on the site. Every change is additive: no prop, export, token, or registry name was removed or renamed. See `docs/provenance.md` for the source patterns.

### Added

- `ArrowLink`, a text link with an arrow that says where it goes: right for a page on this site, up and out for another site. An external link opens in a new tab with `rel="noopener noreferrer"` and tells screen readers so. It has `link` and `foreground` tones, three sizes, `asChild` for router links, and `arrowLinkVariants()` for templates.
- `LinkList` and `LinkListItem`, a ruled list of destinations with a note under each label and an arrow at the edge, for the "where next" end of a section.
- `StatusIndicator`, a square status mark and a word. The mark's shape (solid, half, or outline) carries the state as well as its colour, and the mark is hidden so the word is what is read.
- `SegmentedControl` and `SegmentedControlItem`, one choice from a few short options side by side. It is a radio group on the Radix primitive: one tab stop, arrow keys, a hidden input for forms, two sizes, and `fullWidth`.
- `TabNav` and `TabNavLink`, a row of links to sibling pages that scrolls sideways on a phone without a scrollbar, fades the edge that has more, and scrolls the current page into the middle. It watches `aria-current`, so it works with any router.
- `Countdown` and `formatCountdown`, time left until a deadline. It is a `role="timer"` region that does not announce every tick; a status message announces the warning once and "time is up" once, and `onComplete` runs once per deadline. It shows `--:--` until hydration, so a static page does not show a stale time.
- Each of the above has behaviour tests, an axe check, a live example, API, keyboard, and accessibility notes, and a registry item. The consumer test renders them from the packed tarball.
- Aback Chess and Dronacharya on the Built with page and in each component's "Used in" list. Aback Chess imports ten components from the npm package; Dronacharya is listed where its own interface package has the same pattern.

### Changed

- The home page's pricing card uses Segmented Control for the billing period, the status card adds Status Indicators, and section links use Arrow Link.
- The home page's opening and closing sections have a blue backdrop after Aback Launch's hero: a wash of the lightest brand blue, two soft glows of the same hue, and a faint blue grid, in light and dark. Text on it uses a darker secondary colour so it keeps at least 4.5:1 contrast where the wash is strongest.
- Development dependencies are updated within their ranges, and Wrangler to 4.162.0. `bun audit` went from nine advisories (four high) to one moderate, in a dependency of ESLint 9. None of them were in a package `@aback-ui/ui`, `@aback-ui/tokens`, or `aback-ui` installs.
- The repository has issue forms for bug reports and component proposals, and a pull request checklist.

## 0.3.0 - November 2026

Five new components and two component upgrades, chosen by reading how Aback Tools, Aback Launch, and Aback Audit build their interfaces and what each one still writes by hand. Every change is additive: no prop, export, token, or registry name was removed or renamed. See `docs/provenance.md` for the source patterns.

### Added

- `Meter`, a measurement in a known range (a score, a quota, a password strength) with a label, a visible value, five tones, and three sizes. It renders `role="meter"`, reads `valueLabel` instead of a bare percentage, and needs no client JavaScript. Use `Progress` for a task that is running.
- `Item`, a row of media, title, description, and actions with `ItemMedia`, `ItemContent`, `ItemTitle`, `ItemDescription`, and `ItemActions`. It covers feature lists, link cards, and file rows, and only shows hover and focus styles when it renders as a link or a button.
- `Panel`, a bordered zone inside a card for options and results, with a title, icon, description, and actions. A titled panel is a named group, not a landmark.
- `Prose`, typography for long-form content and HTML rendered from Markdown, in a 14px and a 17px size. Every rule has zero specificity, so a class on an element inside it wins without `!important`.
- `Listbox`, a styled single-select on the Radix Select primitive with groups, labels, separators, typeahead, and a hidden native select for form submits. The native `Select` is unchanged.
- `Button` gained `loading` and `loadingText`. A loading button shows a spinner in place of its icon, sets `aria-busy`, ignores clicks and form submits, and stays focusable.
- `Field` now wires its control. Give it one control and it sets `id`, `aria-describedby`, `aria-invalid`, and `aria-required`; pass a function to reach a wrapped control. It also gained `orientation="horizontal"` for a checkbox or switch beside its label, and `action` for a control at the end of the label row. `htmlFor` is now optional.
- Each of the above has behaviour tests, an axe check, a live example, API and accessibility notes, and a registry item. The consumer test renders them from the packed tarball.
- `CommandDialog` gained `commandProps`, which reaches the Command inside the dialog: pass `filter` for your own ranking, `shouldFilter={false}` for server results, or `loop`.
- Installation guides for Next.js and Vite, each verified against a freshly created app.
- `/themes`, a theme generator that builds a contrast-checked Aback theme from one brand colour and previews it on real components.
- `/colors`, every theme colour as HEX, RGB, HSL, and OKLCH, read from the tokens package.
- Free tools: a WCAG contrast checker, a HEX, RGB, HSL, and OKLCH converter, and a Tailwind CSS colour scale generator.
- A blog with seven guides and an RSS feed, an FAQ page, and an About page.
- Structured data on every page, a generated social card per page, and sitemap dates taken from git history. See `docs/seo.md`.

### Changed

- The `button` registry item now depends on `@tabler/icons-react`, for the loading spinner. The npm package already depended on it.
- When `Field` receives `htmlFor` and a control with the same `id`, it now adds the description and error links the control is missing. A control with a different `id` is left untouched, as before.
- The documentation site's blog, About, colour, and tool pages use the library's `Prose` instead of a private copy.
- The home page opens with a working form built from Field, Listbox, Meter, Checkbox, and a loading Button beside the headline, in place of a text-only hero. The component wall gained Meter and Item cards, ends its columns at the same height, and shows six cards on a phone instead of nine.
- The site footer is six even columns with GitHub and npm links, and the header links to the repository.
- A component's API reference is a table in a wide column and one block per prop in a narrow one, so the type, default, and description are readable on a phone without scrolling sideways.

### Fixed

- The theme removed the keyboard focus outline from every plain link, button, input, and summary in Chrome and Safari and put nothing back, so an element without a ring utility had no focus indicator. Every focusable element now gets a 2px outline in the focus-ring colour, and components still replace it with their own ring. Elements with `tabindex="-1"` stay quiet. Projects that copied the theme can see the change with `aback-ui diff theme` and take it with `aback-ui add theme --overwrite`.
- The Field example had a hint that was never linked to its input. Field now makes that link itself.
- The header search ranked unrelated pages above the one whose name was typed: "meter" listed Theming and Blocks first. It now matches whole words of the query and orders results by how well the title matches.
- Grids with an uneven number of items (the colour ramps, the blog index, the home page questions) drew an empty filled cell at the end of the last row.
- The accessibility page and the Date Picker page logged a duplicate React key for two keyboard rows.
- The catalogue filter's placeholder suggested "upload", which matched nothing. It now suggests "file".
- Guide pages shared the home page's `og:url` and social title, and every page shared its Twitter title.
- The Dialog accessibility notes said Radix sets `aria-modal`; it hides the rest of the page with `aria-hidden` instead.
- The home page badge showed v0.1; it now reads the package version.

## 0.2.2 - October 2026

The first release published from a GitHub tag through npm trusted publishing, with provenance, instead of from a maintainer's machine.

### Fixed

- The `@aback-ui/ui` README on npm no longer says the package is not published.

## 0.2.1 - October 2026

### Fixed

- `aback-ui init` and `add` failed in a new Next.js app with "Could not read tsconfig.json". The tsconfig reader treated the `/*` in paths such as `"@/*"` and `"**/*.ts"` as comment markers. It now skips over strings when removing comments and trailing commas.

## 0.2.0 - October 2026

The first release published to npm: `@aback-ui/tokens`, `@aback-ui/ui`, and the `aback-ui` CLI.

### Added

- Sixteen components drawn from patterns in Aback Tools, Aback Launch, and Aback Group, each with behavior tests, an axe check, a live example, API, keyboard, and accessibility notes, and a registry item: Copy Button, Input Group, Dropzone, Rating, Stat and Stat Grid, Description List, Relative Time, Steps, Code Block, Layout (Container, Stack, Group, Grid), Section Heading, Theme Toggle (with `useTheme` and `ThemeScript`), Skip Link, Table of Contents, Reading Progress, and Share Buttons.
- `Badge` gained soft `danger` and `info` variants and a `dot` prop. `AvatarGroup` overlaps avatars and collapses the rest into an announced "+N". Both are additive.
- Twelve blocks: Site header, Site footer, Hero, Feature grid, Pricing, FAQ (with escaped FAQPage structured data), Newsletter signup, Call to action, Cookie consent, Not found, Contact form, and Article layout. Previews live in a separate docs file, so an installed block contains only the pattern.
- Block pages preview each block in a frame at desktop, tablet (768 px), and mobile (375 px) widths, so media queries, sticky headers, and fixed banners behave as they would on a real page. Frames are served from `/view/blocks/{name}` and kept out of search.
- Install commands show npm, pnpm, yarn, and bun; the choice is remembered per browser and every command on the page switches together.
- The component catalogue filters by text and category, with a live result count and an empty state.
- `/llms.txt` and `/llms-full.txt` are generated from the registry and the component docs, replacing a hand-written file that listed 24 components. The full file carries every API, keyboard, and accessibility note.
- The docs site uses the real Aback mark from the product sites, a web app manifest, and app icons.
- Block tests (`bun run test:blocks`): submission, validation, and consent behavior, structured-data escaping, an axe check on every block preview, and a catalogue test that fails when a component lacks a category, example, or API entry.
- The consumer test now compiles a Tailwind v4 stylesheet against the packed packages and proves the `@source` line the npm setup needs.

- `Calendar`, `DatePicker`, and `DateRangePicker`, built on react-day-picker with Aback token styling: single, multiple, and range selection, bounded dates, locale-aware labels via `Intl.DateTimeFormat`, a hidden ISO input for native forms, and and a range flow that stays open until the two ends are chosen. Includes behaviour tests, axe checks, live examples, API/accessibility notes, and registry items.
- `Combobox`, a searchable single-select built from the library's own Popover and Command: filtering by label or hidden keywords, disabled options, check-marked selection, hidden form input, and full keyboard operation. Includes tests, axe checks, an example, documentation, and a registry item.
- `aback-ui doctor`, a read-only project diagnosis with human and `--json` output: Node, framework, Tailwind v4, aback-ui.json, style, path aliases, `cn()` utility, theme import, `styles/aback.css`, registry template, installed components, and lockfile conflicts. Errors exit non-zero; warnings do not.
- `Toast` and `Toaster`, an Aback-themed sonner surface: token-driven status colours, square geometry, tabler icons, a themed close button, and light/dark following. `toast` is re-exported so consumers do not depend on sonner directly. Includes four behaviour tests, the docs example, API/accessibility notes, and a registry item.
- `Dashboard shell` block: persistent sidebar, mobile sheet navigation, top bar, optional search/sign-out, and page header. Navigation is real anchors with `aria-current`; optional controls are omitted rather than rendered dead.
- The documentation search now uses the library's own `Command` component instead of a hand-rolled listbox, giving it cmdk's combobox semantics, filtering, and roving selection.
- `CommandDialog` gained `showCloseButton`, so a search palette can omit the corner close control without hiding the dialog title from assistive technology.
- `aback-ui`, the Aback UI CLI (`npx aback-ui@latest add button`): `init`, `add`, `diff`, `list`, and `view`, with project detection, dependency-graph resolution, dry runs, a guarded overwrite policy, and path-traversal protection.
- Seven components: Alert Dialog, Avatar, Popover, Progress, Radio Group, Sheet, and Toggle Group, each with behavior tests, an axe structural check, a live documentation example, API and accessibility notes, and a validated registry item.
- A CLI documentation page at `/docs/cli`, CLI entries in the docs navigation, sitemap, and the component installation section, plus a component status update for the seven beta items.
- `packages/cli` tests for argument parsing, target safety, registry ordering and cycles, init/add behavior, overwrite protection, dry runs, block installs, and command dispatch.
- Three components: Command (cmdk, with a labelled combobox and a dialog palette), Slider, and ScrollArea, each with tests, docs, and a registry item.
- `registry:block` support in the registry build and CLI, with `components/blocks` install targets, registry-dependency validation for composed imports, and a `registry:block` item type.
- Three components: Pagination (button and link modes, collapsing ranges), Collapsible, and Hover Card, each with tests, docs, and a registry item.
- Three blocks: Users table (search, role filtering, sorting, row actions, empty state, and pagination over a provided member list), Sign in, and Settings section. Each has a live documentation page, catalogue and navigation entries, install commands, customization and accessibility notes, and a sitemap entry. Blocks live at `registry/blocks` so the preview and the installed source are identical.
- `aback-ui diff [items...] --all --json`, which compares installed files with the registry, prints a contextual line diff, and never writes. CI can use the JSON output to detect drift.

### Fixed

- `Calendar` day buttons are now named "Sunday, November 1, 2026" instead of react-day-picker's "Sunday, November 1st, 2026", so each name contains the visible day number (WCAG 2.5.3, Label in Name). Days outside the current month no longer use reduced-opacity text, which fell below 4.5:1. Pass `labels` to override the names.
- `AvatarFallback` initials use ink instead of muted text; muted text on the muted fill measured 4.34:1.
- The `CodeBlock` language label uses ink; muted text on the caption bar measured 4.34:1.
- `TableOfContents` reads the active section from the scroll position once per frame instead of waiting for intersection changes, so a fast scroll that jumps past a section no longer leaves the wrong entry marked. At the bottom of the page the last entry is marked. The props are unchanged.
- Calendar was missing from the catalogue, sidebar, and search because its registry category was spelled "Data display". The registry build now rejects unknown component categories.
- The package README said npm consumers need no Tailwind configuration. Tailwind v4 does not scan `node_modules`; the README and installation guide now document `@source "../node_modules/@aback-ui/ui/dist"`.
- The docs site kept private copies of CopyButton, CodeBlock, ThemeToggle, and ThemeScript. It now uses the library components it documents.
- The dashboard shell preview used metric numbers as headings, skipping a heading level; it now uses Stat tiles.

- A custom or local registry now resolves `https://abackui.com/r/*.json` dependencies against the active registry. Previously a local preview install still reached the production host, which broke offline installs and self-hosted mirrors. Third-party registry URLs are left untouched.

### Changed

- Aback UI installs with its own CLI. Every install command on the site and in the READMEs is `npx aback-ui@latest …`; the shadcn CLI is no longer documented or needed.
  - The CLI package is named `aback-ui` (was `@aback-ui/cli`), so `npx aback-ui` works without a scope.
  - The CLI ships the whole registry inside its npm package and installs from it by default: no code is downloaded from a website, and the files always match the CLI version. `--registry`, `ABACK_UI_REGISTRY`, or a custom `@aback` entry still select a mirror.
  - The project config is `aback-ui.json` (was `components.json`), with a published schema at `abackui.com/schema/aback-ui.json`. Registry items and the index point at `abackui.com/schema/registry-item.json` and `registry.json` instead of shadcn's schemas.
  - The release workflow publishes the CLI after the two library packages, and the consumer test runs `init` and `add` from the packed CLI tarball with the network blocked.
- The repository separates what ships from the website: npm packages in `packages/`, item definitions and block source in `registry/` (a private workspace), and abackui.com in `website/` (was `apps/docs`).
- The documentation is reorganized into Get started, Foundations, Components, Blocks, and Resources, with rewritten Introduction, Installation, CLI, Theming, and Registry format guides, and new npm package, Dark mode, Contributing, and Changelog pages. Guides use numbered steps, callouts, and previous and next links, and component pages show CLI, npm package, and manual install tabs.
- Root `typecheck`, `test`, and `build` now include the CLI; CI builds the CLI binary before the documentation site.
- The documentation site was redesigned:
  - One page width is shared by the header, footer, home page, and docs.
  - The docs sidebar now shows from 768 pixels. Previously there was no navigation between 768 and 1024 pixels.
  - Below 768 pixels, a left drawer carries the same navigation tree, Blocks included.
  - Docs pages gain a sticky "On this page" rail, linkable section headings, and previous and next links.
  - Component pages open with Preview and Code tabs. They also gain an import snippet built from the installed file's exports, Kbd key combinations, and a "Copy as Markdown" action.
  - Block pages render the desktop preview at a true 1280 pixel viewport scaled to the column, start at phone width on small screens, and list the components each block installs.
  - The blocks gallery and the home page show live, inert thumbnails of each block.
  - The home page was rebuilt around a wall of working components.
  - Code samples are highlighted with Shiki at build time; no highlighter ships to the browser.
  - An axe scan of 16 pages in both themes reports no violations.

## 0.1.0 - October 2026

Initial public foundation.

### Added

- Semantic token package with light and dark themes, the Aback Blue ramp, square geometry, status colors, scrollbars, and reduced-motion handling.
- 24 accessible React components: Accordion, Alert, Badge, Breadcrumbs, Button, Card, Checkbox, Dialog, Dropdown Menu, Empty State, Field, Input, Kbd, Label, Page Header, Select, Separator, Skeleton, Spinner, Switch, Table, Tabs, Textarea, and Tooltip.
- A validated source-copy registry with a theme item, shared class utility, and per-component npm and registry dependencies.
- abackui.com documentation app with live previews, copyable install commands, a component catalogue, design token reference, registry guide, accessibility notes, dark mode, and keyboard search.
- Production usage documentation for Aback Tools and Aback Launch.
- Behavior tests for interactive components, axe structural checks, registry validation, and a package export smoke test.

### Added

- npm publishing readiness for `@aback-ui/ui` and `@aback-ui/tokens`: repository, homepage, bugs, author, engines, and `./package.json` export entries, plus a shipped MIT LICENSE and README in each tarball.
- `scripts/verify-publishable.mjs`, wired into `prepublishOnly`. It refuses to publish if an `exports` entry points at a missing file, a `files` entry does not exist, the tarball is empty, the LICENSE is absent, test source or build caches would ship, or the built output contains a localhost URL, a monorepo path, or an absolute developer path.
- `tests/consumer` and `bun run test:consumer`, which pack both packages with `npm pack`, install the tarballs, typecheck the shipped declarations, and render eight component scenarios from the packed entry points.
- `.github/workflows/release.yml`, which re-runs every check on a version tag, verifies the tag matches both package versions, and publishes tokens then UI to npm.

### Fixed

- The UI build wrote `dist/.tsbuildinfo` into the publishable output. The build info file now lives outside `dist`.

### Known limitations

- The npm packages are built, guarded, and verified against packed tarballs, but not published to a registry yet. The release workflow is ready and waits on an `NPM_TOKEN` secret.
- Blocks are not shipped.
- Automated visual regression and manual screen-reader review are not complete.
