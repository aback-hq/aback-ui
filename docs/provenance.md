# Provenance

Aback UI is built for Aback Group products first, then engineered for reuse. This record covers the origin of the initial source.

## Source review

| Source | What was reviewed | Outcome |
| --- | --- | --- |
| Aback Tools (`abacktools.com`) | `src/components/ui`, `src/components/common`, `src/app/globals.css`, `DESIGN.md` | Patterns and tokens were reviewed, product logic removed, and components reimplemented for a general API. |
| Aback Launch (`abacklaunch.com`) | `src/components/ui`, `src/app/globals.css`, component usage across the launch, blog, and account surfaces | Overlay, alert, data display, and form patterns informed the shared implementations. No auth, billing, or launch-specific code was copied. |
| Aback Group (`aback.group`) | `components/ui`, `components/site-header.tsx`, `components/sections`, `components/products/product-status.tsx`, `components/theme-toggle.tsx` | Header, section heading, status badge, and theme toggle patterns informed the shared implementations. No product directory data was copied. |

No Aback product's API clients, internal endpoints, tenant or account assumptions, billing rules, analytics payloads, or customer data are part of this repository. Components are independent of Aback product backends.

## Third-party software

| Dependency | License | Use |
| --- | --- | --- |
| React | MIT | Component runtime |
| Radix UI (`radix-ui`) | MIT | Accessible dialog, menu, select, tooltip, tabs, accordion, checkbox, switch, label, separator, slot primitives |
| Tabler Icons | MIT | Interface icons |
| Tailwind CSS | MIT | Styling primitives |
| class-variance-authority | Apache-2.0 | Variant APIs |
| clsx | MIT | Class composition |
| tailwind-merge | MIT | Class conflict resolution |
| Geist (font) | SIL Open Font License 1.1 | Typeface, self-hosted through the `geist` package |

No third-party component source was copied verbatim. Behavior follows the public WAI-ARIA Authoring Practices and each primitive's documented API.

The Aback mark and Aback Blue color are brand assets of Aback Group. The MIT license covers the code, not the trademarks.

## Additions

Add a row here when a component is adapted from another repository or a third-party source, including the source path, commit or date, license, required notices, and a summary of what changed. Do not publish extracted code while ownership or license is unclear.

### October 2026: patterns from the three Aback products

Reviewed at Aback Tools `ba7a6e621`, Aback Launch `837a71a`, and Aback Group `df744d0` (all 2026-10-24/25). The three repositories carry no license file and are owned by Aback Group. Nothing below was copied: each item was **independently reimplemented** from the pattern for a general API, at the owner's request.

| Aback UI item | Source pattern | Excluded from the source |
| --- | --- | --- |
| Copy Button | Tools `common/CopyButton.tsx`, Launch `launch/CopyTextButton.tsx` | i18n hooks, agent markers (`data-agent-*`) |
| Input Group | Tools `common/field-affix.tsx`, `common/SearchBar.tsx` | i18n hooks |
| Dropzone | Tools `common/DropZone.tsx`, `common/MultiDropZone.tsx` | Tool text provider, agent markers |
| Rating | Launch `feedback/components/FeedbackRatingStars.tsx` | Feedback form wiring |
| Stat | Tools `common/StatTile.tsx`, `common/StatGrid.tsx`; Launch `sections/stats/StatItem.tsx` | Tone aliases, legacy colour mapping, i18n |
| Description List | Tools `common/KeyValueRows.tsx` | i18n hooks |
| Relative Time | Launch `common/RelativeTime.tsx` | English-only formatter (replaced by `Intl.RelativeTimeFormat`) |
| Steps | Launch `sections/how-it-works/StepCard.tsx`; DESIGN.md 11.8 step marker | Launch copy |
| Code Block | Tools `blog/BlogCodeBlock.tsx`, `common/TextOutputBox.tsx` | Download action, blog styling |
| Layout | Tools `layout-primitives`, Launch `layout-primitives` | The deprecated numeric `Stack` |
| Section Heading | Group `sections/section-heading.tsx`, Tools `common/SectionHeader.tsx` | None |
| Theme Toggle | Tools `common/ThemeToggle.tsx`, Group `theme-toggle.tsx` | next-themes provider, i18n |
| Skip Link | DESIGN.md 11.3 and the shells of all three products | None |
| Table of Contents | Tools `blog/BlogTableOfContents.tsx`, Launch `legal/LegalTableOfContents.tsx` | Blog-specific markup |
| Reading Progress | Tools and Launch `BlogReadingProgress.tsx` | None |
| Share Buttons | Tools `blog/BlogShareButtons.tsx`, Launch `launch/ShareButton.tsx` | Share analytics events |
| Avatar Group | Launch `sections/social-proof/FounderAvatarCluster.tsx` | Analytics impression event, founder data |
| Badge `danger`, `info`, `dot` | Group `products/product-status.tsx`, Tools `common/StatusBadge.tsx` | Product status map |
| Site header, Site footer | Group `site-header.tsx`, `site-footer.tsx`; Launch `navigation/Navbar.tsx`, `sections/footer`; Tools `layout/Navbar.tsx`, `layout/Footer.tsx` | Locale switcher, ad slots, product links |
| Hero, Feature grid, Call to action | Launch `sections/hero`, `sections/features`, `sections/cta`; Group `sections/hero.tsx` | Live platform stats, launch scheduler |
| Pricing | Launch `sections/pricing/PricingCard.tsx` | Geo pricing, checkout |
| FAQ | Tools `common/FAQSection.tsx`, `FAQSchema.tsx`; Launch `sections/faq` | Product questions |
| Newsletter signup | Tools `layout/NewsletterSignup.tsx`, Launch `newsletter/components/NewsletterInlineForm.tsx` | Provider API calls, analytics |
| Cookie consent | Launch `analytics/AnalyticsConsentBanner.tsx` | Google tag loading |
| Not found | Tools 404 page, Launch `common/NotFoundContent.tsx` | Product links |
| Contact form | Launch `contact/ContactForm.tsx` | Server action, rate limiting |
| Article layout | Tools `blog/BlogPostLayout.tsx`, `guides/GuidePostLayout.tsx`; Launch `blog/BlogPostView.tsx` | Ad slots, CMS loading, related posts |

### November 2026: gaps found in Aback Tools, Aback Launch, and Aback Audit

Reviewed at Aback Tools `f1e8241af`, Aback Launch `da02873`, and Aback Audit `a9ac6f5` (all read on 2026-11-11). The three repositories carry no license file and are owned by Aback Group. Nothing below was copied: each item was **independently reimplemented** from the pattern for a general API, at the owner's request. Aback Audit already imports the published packages, so its source was read for what it had to write by hand.

| Aback UI item | Source pattern | Excluded from the source |
| --- | --- | --- |
| Button `loading`, `loadingText` | Tools `common/ActionButton.tsx` (DESIGN.md 11.1); Launch `contact/components/ContactSubmitButton.tsx`; Audit's inline spinner buttons | i18n hooks, agent markers (`data-agent-action`), the `icon` prop (the spinner replaces the button's own icon instead) |
| Field wiring, `orientation`, `action` | Tools `common/LabeledInput.tsx`, `LabeledNumberInput.tsx`, `LabeledSelect.tsx`, `CheckboxGroup.tsx`, `TextOutputBox.tsx`; Launch `contact/components/FormFieldWrapper.tsx`, `ui/field-error.tsx` | Agent field keys, the value and onChange wrappers (the control keeps its own props), focus helpers |
| Meter | Tools' hand-written score and usage bars (844 `role="progressbar"` elements used as readings); Launch `karma/KarmaSummary.tsx`; Audit `report/ReportPage.tsx` score bars | Score thresholds and rating words, which stay in the product |
| Item | Tools `common/FeatureItem.tsx`, `UseCaseItem.tsx`, `InfoBlock.tsx` (icon mode), `RelatedToolCard.tsx`, `FileInfo.tsx` (DESIGN.md 9.3, 11.7); Audit's link cards | The icon-prop resolver, bold-marker text parsing, tool registry lookups |
| Panel | Tools `common/Panel.tsx` (DESIGN.md 11.6 options panel) | Tool text provider |
| Prose | Aback UI website `components/prose.tsx` (original to this repository, now removed in favour of the component); Audit `web/styles/globals.css` `.prose-aback`; DESIGN.md 11.8 | The `display: block` table rule from Audit, which can drop table semantics in some browsers |
| Listbox | Launch `ui/select.tsx`, a Radix Select wrapper; Audit `scripts/lib/select.ts`, a hand-written listbox | Launch's rounded and item-aligned defaults |
| Theme focus outline | Audit `web/styles/globals.css`, which restores the outline the theme removed | None |

Listbox is built on the Radix UI Select primitive from the `radix-ui` package already listed above (MIT). No dependency was added.

### November 2026: Aback Chess, Aback Group, and Aback Jobs (formerly Dronacharya)

Reviewed at Aback Chess `158ec3b`, Aback Group `2b5895a`, and the Aback Jobs platform repository, then named Dronacharya, at `be6d31d` (all read on 2026-11-15). The repositories carry no license file and are owned by Aback Group. Nothing below was copied: each item was **independently reimplemented** from the pattern for a general API, at the owner's request. Aback Chess already imports the published packages, so its source was read for what it builds itself.

| Aback UI item | Source pattern | Excluded from the source |
| --- | --- | --- |
| Arrow Link | Group `components/arrow-link.tsx` | The `inverse` tone, which needs colour roles the theme does not have; the hard-coded Next.js `Link` (asChild takes any router link instead) |
| Link List | Group `components/link-list.tsx` | The items-array API and the special case for `mailto:` links; the list now takes composed items |
| Status Indicator | Group `components/products/product-status.tsx` (filled, half, and open status marks) | The product status names and labels, which stay in the product; the raw green and amber colours, replaced by the theme's status roles |
| Segmented Control | Chess `components/vision/Segmented.tsx` and `navigation/ThemeSegmented.tsx`, hand-written radio groups | The Club styling (rounded corners, raised edge shadow) and the hand-written arrow-key handling; Radix RadioGroup supplies the keyboard behaviour |
| Tab Nav | Chess `components/navigation/TabStrip.tsx` | The dependency on Next.js `usePathname`; the row watches `aria-current` instead, so it works with any router |
| Countdown | Aback Jobs (formerly Dronacharya) `apps/exams/src/components/paper-test.tsx` (exam timer); Chess `components/tools/clock/ClockHalf.tsx` (chess clock) | Pausing, increments, and sounds from the chess clock; exam submission and the low-time threshold, which the caller sets |

Segmented Control is built on the Radix UI RadioGroup primitive from the `radix-ui` package already listed above (MIT). No dependency was added.

### November 2026: the Aback Tools interface revamp

Reviewed at Aback Tools `e2e994eab` on the `production` branch (read on 2026-11-15), after the `ui-revamp` merge `d668ea29b`. The repository carries no license file and is owned by Aback Group. Nothing below was copied: each item was **independently reimplemented** from the pattern for a general API, at the owner's request.

| Aback UI item | Source pattern | Excluded from the source |
| --- | --- | --- |
| Search Trigger | Tools `common/SearchBar.tsx` (`md` and `hero` sizes) | The global `open-search` window event and i18n hooks; the hard-coded ⌘K hint, replaced by a shortcut the component binds itself and labels per platform |
| Item `accent` | Tools `config/category-accents.ts`, `tools/ToolCard.tsx`, and the category tiles in `home/HomeHero.tsx` | The fixed table of twenty category class strings; any CSS colour is accepted instead |
| Theme Toggle `transition="reveal"` | Tools `common/ThemeToggle.tsx` (`setThemeWithRipple`) | The injected `<style>` element that turned off the cross-fade, replaced by animations on both snapshots so a strict style CSP is not needed |
| Search hero block | Tools `home/HomeHero.tsx`, `common/SearchDialog.tsx` (popular items before typing) | The tool catalogue, the live usage counter and its API, locale handling, and the sponsor slots |

The revamp's theme followed in 0.6.0, at the owner's request: the Aback Blue action fill, the cool off-white canvas and slate text, the true black dark theme with neutral greys, solid dark hairlines, and the square scrollbar thumb. Its values were converted from the OKLCH in Tools `src/app/globals.css` to hex. The website also took the centred search hero, the faint hero light, the underlined navigation, and the logo lockup. Not taken: the card shadow tokens (cards already use the elevation in `DESIGN.md` 8.2), the global rules that restyle boxed icons and blue fills by selector in Tools' older tool pages, the sponsor chips, and the sidebar tree.

### November 2026: joined grids and the blue stage

Reimplemented, not copied; read on 2026-11-29. Both repositories are owned by Aback Group.

| Aback UI item | Source pattern | Excluded from the source |
| --- | --- | --- |
| `Grid joined`, `StatGrid joined`, joined block grids | Aback Tools `production` `d9d8460dd` and `70591c898`: the `.grid:has(> .tool-card)` rule in `src/app/globals.css` | The `:has()` selector and the `tool-card` class; the prop styles the grid's direct children instead, so it works in every browser |
| `--stage` and `--inverse` tokens, the pale focus ring inside them | Aback Sign `f332610`, `src/app/globals.css` (marketing surfaces) | The `type-` scale and plate shadows, which stay in each site's own CSS; abackui.com's home hero redraws the Sign hero layout with its own scene of Aback UI components |

### November 2026: charts, confirmation, and unsaved changes

Bar List, Column Chart, Confirm Dialog, and Save Bar are independent reimplementations of patterns that two Aback products in development (owned by Aback Group, read on 2026-11-29) each wrote for themselves. Nothing was copied: the components were written for this library, in its tokens and square geometry, with their own tests.

| Aback UI item | Source pattern | Excluded from the source |
| --- | --- | --- |
| Column Chart | A single-series column chart with a keyboard tooltip and table view, and a stacked daily chart with a legend | Product number formatting and units, the fixed "submissions" wording, and the colour classes of one product's series |
| Bar List | Ranked bars with value and share | Product-specific label rendering |
| Confirm Dialog | A typed-confirmation dialog on Alert Dialog | The form library wiring; the component adds a focus start in the field, Enter to confirm, and a lock on dismissal while the action runs |
| Save Bar, `useBeforeUnload` | A sticky unsaved-changes bar with a leave guard | The router's navigation blocker and the product's draft model; the component is router-agnostic |

### Brand assets

`website/public/aback-logo-128.png` is copied from Aback Tools `public/` (identical to Aback Group's). `apple-touch-icon.png`, `icon-192.png`, and `icon-512.png` are copied from Aback Launch `public/`. They are Aback Group trademarks used by the documentation site, not part of any npm package or registry item, and not covered by the MIT license.

### December 2026: the 0.8.0 audit

Every Aback repository was read on 2026-12-29 for what it still writes by hand. The repositories carry no license file and are owned by Aback Group. Nothing below was copied: each item was **independently reimplemented** from the pattern for a general API, at the owner's request. Products that have not launched are not named here.

| Aback UI item | Source pattern | Excluded from the source |
| --- | --- | --- |
| File List | PDF `components/workbench/file-list.tsx`; Zip `src/components/tool/FileList.tsx`; Images `components/workflows/file-list.tsx`; Creator `components/kit/dropzone.tsx` (`FileRow`); Audio `components/workbench/FileCard.tsx`; Tools `common/BatchProgress.tsx` | PDF thumbnails, page counting and passwords; image and audio metadata; before and after sizes; ZIP downloads; i18n hooks; drag and drop reordering |
| Filter Chips | Launch `my-launches/LaunchesToolbar.tsx` and `launch-platforms/PlatformExplorer.tsx`, Group `products/product-directory.tsx`, Chess `puzzles/ThemeChip.tsx`, Jobs `campus/components/ui.tsx` (`FilterChip`) | Launch statuses and their counting, product data and category lists, chess theme artwork, the rounded shapes of Chess and Jobs, and the search and sort controls beside the chips |
| Form Dialog | Launch `admin/ads/AdFormDialog.tsx`, PDF `workbench/password-dialog.tsx`, and one `FormDialog` that three Aback products in development share by copying | The API calls, the ad and password fields, router navigation, and the products' own error formatting |
| Line Chart, Sparkline | Analytics `components/charts/AreaChart.tsx`, `Sparkline.tsx`; Type `apps/web/src/components/charts/line-chart.tsx`; DR `components/charts/HistoryChart.tsx`; Chess `components/admin/charts.tsx` (`TrendChart`, `Sparkline`); Launch `admin/components/charts/LineChart.tsx`; Jobs `apps/web/src/jobs/components/admin/charts.tsx` | Notes and detected-change markers, error markers, goal lines, date gap rules, metric queries, named number formats, width measuring with ResizeObserver |
| Nav Progress | Assist, Inspect, and Docs `app/components/nav-progress.tsx` (the same file); Feedback `app/root.tsx`; Social `src/components/layout/NavigationProgress.tsx`; Jobs `packages/ui/src/navigation-progress.tsx` | The React Router and Next.js hooks, the click listener and link rules, the give-up timer and page reload, the page veil and its section colours |
| Password Input | The show and hide control in Tools `tools/crypto/encryption/aes-text-encrypt-decrypt/UploadSection.tsx` and `pdf/security/protect-pdf/ProtectPdfToolClient.tsx`, and the password fields of three Aback products in development | Strength meters, sign-in and encryption logic, built-in labels and error text (Field does both), and `aria-pressed` beside a changing name |
| Sidebar | Tools `layout/Sidebar.tsx` and `layout/SidebarLinks.tsx`, PDF `components/layout/sidebar.tsx`, Images `components/layout/sidebar.tsx`, ZIP `src/components/layout/Sidebar.tsx`, and the app shells of two Aback products in development | The tool catalogues and their lazy loading, category accent colours, i18n hooks, saved open groups, the Redux and preference stores, workspace and project switchers, plan usage, notifications, and fixed page positioning |
| Task Progress | PDF `components/workbench/progress-panel.tsx`; Audio `components/workbench/ProgressPanel.tsx`; Zip `src/components/tool/JobStatus.tsx` (`JobProgress`, `ErrorNotice`); Video `components/tool/Panels.tsx` (`ProgressPanel`); Tools `common/BatchProgress.tsx` | Engine phases and step names, throughput and time estimates, error codes and links to repair tools, the clock that ran inside the panel, i18n hooks |

No dependency was added.
