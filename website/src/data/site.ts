export const site = {
  name: "Aback UI",
  url: "https://abackui.com",
  title: "Aback UI",
  description:
    "The building blocks for serious applications. Accessible React components, design tokens, and a source-copy registry from Aback Group.",
  tagline: "The building blocks for serious applications.",
  registry: "https://abackui.com/r",
  /** The CLI as it is run with npx. Pinning @latest keeps the bundled registry current. */
  cli: "aback-ui@latest",
  author: "Aback Group",
  repository: "https://github.com/aback-hq/aback-ui",
  npm: "https://www.npmjs.com/package/@aback-ui/ui",
  /** The version this site documents: what the packages in this repository are. */
  version: "0.8.0",
  /**
   * The newest version on npm. While it is behind `version`, the pages say
   * so, and new items show a command that works before the release. Set it to
   * `version` right after publishing (docs/release-process.md).
   */
  npmVersion: "0.7.0" as string,
} as const;

/** False between deploying the docs for a version and publishing it to npm. */
export const isReleased = site.npmVersion === site.version;

export interface NavItem {
  title: string;
  href: string;
  description?: string;
  /** Other words people search for. */
  keywords?: string[];
  external?: boolean;
  /** A static file or route handler, linked with a plain anchor instead of the router. */
  file?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

/** The header links. `exact` marks links whose children are other sections. */
export const mainNav: { title: string; href: string; exact: boolean }[] = [
  { title: "Docs", href: "/docs", exact: true },
  { title: "Components", href: "/docs/components", exact: false },
  { title: "Blocks", href: "/docs/blocks", exact: false },
  { title: "Themes", href: "/themes", exact: true },
  { title: "Tools", href: "/tools", exact: false },
  { title: "Blog", href: "/blog", exact: false },
];

/**
 * The written guides, in reading order. The sidebar, search, the pager at the
 * foot of each guide, and llms.txt all read this list. Components and blocks
 * are listed from the registry instead.
 */
export const guideNav: NavSection[] = [
  {
    title: "Get started",
    items: [
      {
        title: "Introduction",
        href: "/docs",
        description: "What Aback UI is, what is in it, and the two ways to use it.",
      },
      {
        title: "Installation",
        href: "/docs/installation",
        description: "Set up a project and add your first component with the aback-ui CLI.",
        keywords: ["install", "setup", "getting started", "quick start"],
      },
      {
        title: "Next.js",
        href: "/docs/installation/next",
        description: "Step-by-step setup for a Next.js App Router project.",
        keywords: ["nextjs", "app router"],
      },
      {
        title: "Vite",
        href: "/docs/installation/vite",
        description: "Tailwind CSS v4, the @/ alias, and init in a Vite React app.",
      },
      {
        title: "npm package",
        href: "/docs/package",
        description: "Install @aback-ui/ui and import components instead of copying them.",
      },
      {
        title: "CLI",
        href: "/docs/cli",
        description: "Every aback-ui command, option, and the aback-ui.json reference.",
        keywords: ["command line", "terminal", "add", "init", "diff", "doctor"],
      },
    ],
  },
  {
    title: "Foundations",
    items: [
      {
        title: "Theming",
        href: "/docs/theming",
        description: "Semantic colour roles and how to override them safely.",
        keywords: ["theme", "css variables", "brand color", "customize"],
      },
      {
        title: "Dark mode",
        href: "/docs/dark-mode",
        description: "Light, dark, and system themes without a flash on load.",
        keywords: ["night mode", "color scheme", "theme script"],
      },
      {
        title: "Design tokens",
        href: "/docs/tokens",
        description: "Every colour, the Aback Blue ramp, type, spacing, and shape.",
      },
      {
        title: "Accessibility",
        href: "/docs/accessibility",
        description: "Keyboard behavior by component and what has been verified.",
        keywords: ["a11y", "wcag", "screen reader", "keyboard"],
      },
    ],
  },
  {
    title: "Resources",
    items: [
      {
        title: "Registry format",
        href: "/docs/registry",
        description: "The item JSON the CLI installs, its schema, and self-hosting.",
      },
      {
        title: "Contributing",
        href: "/docs/contributing",
        description: "How the repository is organized and how to propose a component.",
      },
      {
        title: "Changelog",
        href: "/docs/changelog",
        description: "What changed in each release.",
      },
      {
        title: "Built with Aback UI",
        href: "/built-with",
        description: "The Aback products whose interfaces shaped the system.",
      },
      {
        title: "FAQ",
        href: "/faq",
        description: "Licensing, requirements, install paths, theming, and accessibility.",
      },
    ],
  },
];

/** Every guide in reading order, for search and previous and next links. */
export const guides: NavItem[] = guideNav.flatMap((section) => section.items);

/** The footer's columns. SiteFooter adds the Aback Group column from data/products. */
export const footerNav: NavSection[] = [
  {
    title: "Get started",
    items: [
      { title: "Introduction", href: "/docs" },
      { title: "Installation", href: "/docs/installation" },
      { title: "npm package", href: "/docs/package" },
      { title: "CLI", href: "/docs/cli" },
    ],
  },
  {
    title: "Library",
    items: [
      { title: "Components", href: "/docs/components" },
      { title: "Blocks", href: "/docs/blocks" },
      { title: "Theming", href: "/docs/theming" },
      { title: "Design tokens", href: "/docs/tokens" },
      { title: "Accessibility", href: "/docs/accessibility" },
    ],
  },
  {
    title: "Tools",
    items: [
      { title: "Theme generator", href: "/themes" },
      { title: "Contrast checker", href: "/tools/contrast-checker" },
      { title: "Colour converter", href: "/tools/color-converter" },
      { title: "Tailwind colour generator", href: "/tools/tailwind-color-generator" },
      { title: "Colors", href: "/colors" },
    ],
  },
  {
    title: "Resources",
    items: [
      { title: "Blog", href: "/blog" },
      { title: "Changelog", href: "/docs/changelog" },
      { title: "FAQ", href: "/faq" },
      { title: "About", href: "/about" },
      { title: "Built with Aback UI", href: "/built-with" },
    ],
  },
  {
    title: "For AI agents",
    items: [
      { title: "llms.txt", href: "/llms.txt", file: true },
      { title: "llms-full.txt", href: "/llms-full.txt", file: true },
      { title: "Registry index", href: "/r/index.json", file: true },
      { title: "Blog RSS", href: "/blog/rss.xml", file: true },
    ],
  },
];
