interface ProductEntry {
  slug: string;
  name: string;
  /** The final address: https, no www, no redirect, no tracking parameters. */
  url: string;
  /** The status in aback-group/data/products.ts. The site shows and links only live products. */
  status: "live" | "building";
  /** The line /from-the-makers shows. Left out for entries that page does not list. */
  line?: string;
  /** Position under "Where to go next" on /from-the-makers. Products without one go under "Also from us". */
  goNext?: number;
  /** The product's own package.json depends on @aback-ui/ui. */
  builtWithAbackUi?: true;
}

/** A product whose interface shaped Aback UI: the ones the registry's `usedIn` metadata can name. */
export interface Product extends ProductEntry {
  slug: "aback-tools" | "aback-launch" | "aback-group" | "aback-chess" | "aback-pdf" | "aback-images" | "aback-sign" | "aback-jobs";
  tagline: string;
  description: string;
  detail: string;
}

/**
 * Every Aback product this site names. Names, addresses, statuses, and lines
 * come from aback-group/data/products.ts, except that the "Where to go next"
 * lines are written for developers and Geeta Nityam is not in that list.
 *
 * Live entries with a `description` shaped Aback UI and make up `products`. A
 * product that is not live, or is in `hiddenProducts`, keeps its registry data
 * but is left off the site's lists and "Used in" labels.
 */
const allProducts: (Product | ProductEntry)[] = [
  {
    slug: "aback-tools",
    name: "Aback Tools",
    url: "https://abacktools.com",
    status: "live",
    goNext: 2,
    line: "Developer and file utilities for the small jobs around a build: convert files and work with text and code, with no installation and no signup.",
    tagline: "Free tools that run in your browser.",
    description:
      "A library of browser-based utilities for files, images, data, and text. The dense tool workbench and square-corner chrome shaped the foundation components.",
    detail: "Component patterns proven across thousands of tool pages.",
  },
  {
    slug: "aback-launch",
    name: "Aback Launch",
    url: "https://abacklaunch.com",
    status: "live",
    goNext: 1,
    line: "Launch what you built: your product gets a permanent page and a spot in a weekly launch list ranked by upvotes.",
    tagline: "Launch once. Get found for years.",
    description:
      "A launch and discovery platform for products. Its forms, dialogs, data tables, and status surfaces shaped the overlay and feedback components.",
    detail: "Overlay, form, and data patterns from a production product.",
  },
  {
    slug: "aback-group",
    name: "Aback Group",
    url: "https://aback.group",
    status: "live",
    tagline: "Software, tools, and technology products.",
    description:
      "The umbrella site and product directory for the Aback ecosystem. Its header, command menu, section headings, and status badges shaped the application patterns.",
    detail: "Directory, navigation, and status patterns from the group site.",
  },
  {
    slug: "aback-chess",
    name: "Aback Chess",
    url: "https://abackchess.com",
    status: "live",
    builtWithAbackUi: true,
    line: "Free chess game review: bring in your games, see every move graded, and practise your mistakes as puzzles.",
    tagline: "Play anywhere. Get better on Aback Chess.",
    description:
      "A chess site for playing, puzzles, and game review. It imports dialogs, sheets, popovers, tooltips, switches, and toasts from the npm package, and its segmented controls, page tabs, and chess clock shaped Segmented Control, Tab Nav, and Countdown.",
    detail: "Installs the npm package and shaped the newest form and navigation patterns.",
  },
  {
    slug: "aback-pdf",
    name: "Aback PDF",
    url: "https://abackpdf.com",
    status: "live",
    line: "Free PDF tools to merge, split, compress, convert, edit, and sign PDFs in your browser.",
    tagline: "Free PDF tools that run in your browser.",
    description:
      "A privacy-first PDF suite: merge, split, compress, convert, edit, and sign without uploading anything. Its file drop area, search dialog, and theme reveal use the same patterns as Dropzone, Search Trigger, and Theme Toggle, and the boxed navigation on this site comes from it.",
    detail: "Browser-only file tools built on the same square, blue-action interface.",
  },
  {
    slug: "aback-images",
    name: "Aback Images",
    url: "https://abackimages.com",
    status: "live",
    goNext: 3,
    line: "Prepare images for your site: convert, resize, and compress them to an exact file size on your own device, without uploading them.",
    tagline: "Free image tools that run locally in your browser.",
    description:
      "Hundreds of image tools for converting, compressing, resizing, and editing on the visitor's device. Its drop zones, tool tabs, tooltips, step lists, and search dialog use the same patterns as the components listed here.",
    detail: "A large tool catalogue with the same shell, search, and workbench patterns.",
  },
  {
    slug: "aback-sign",
    name: "Aback Sign",
    url: "https://abacksign.com",
    status: "building",
    builtWithAbackUi: true,
    tagline: "Sign documents. Automate agreements. Keep control.",
    description:
      "Document signing with signing order, a completion certificate, and an evidence trail. It installs Aback UI from npm and uses more than thirty of its components, from Dialog and Table to Dropzone and Toast. Its blue hero is the one on this site.",
    detail: "Built on the npm packages, from forms to the signing flow.",
  },
  {
    slug: "aback-jobs",
    name: "Aback Jobs",
    url: "https://abackjobs.com",
    status: "live",
    line: "Search every open job in one place, and prepare for company hiring rounds and competitive exams.",
    tagline: "Every open job. One search.",
    description:
      "A job search that also prepares people for company hiring rounds and competitive exams. Its timed exam papers shaped Countdown, and its earlier buttons, badges, cards, keycaps, score bars, and section headings shaped the matching components. Since its November 2026 redesign it has a look of its own.",
    detail: "Timed test and practice patterns from its exam papers.",
  },
  {
    slug: "aback-audio",
    name: "Aback Audio",
    url: "https://abackaudio.com",
    status: "live",
    line: "Free audio tools that compress, convert, cut, and clean up audio in your browser, with no uploads.",
  },
  {
    slug: "aback-creator",
    name: "Aback Creator",
    url: "https://abackcreator.com",
    status: "live",
    line: "Free tools for posting on Instagram, LinkedIn, X, YouTube, and more, running in your browser.",
  },
  {
    slug: "aback-games",
    name: "Aback Games",
    url: "https://abackgames.com",
    status: "live",
    line: "Free browser games you can play instantly on desktop and mobile, with no downloads or sign-up.",
  },
  {
    slug: "aback-video",
    name: "Aback Video",
    url: "https://abackvideo.com",
    status: "live",
    line: "Free video tools to compress, trim, convert, merge, and subtitle video in your browser.",
  },
  {
    slug: "aback-zip",
    name: "Aback ZIP",
    url: "https://abackzip.com",
    status: "live",
    line: "Free tools to create, extract, split, merge, and repair ZIP archives in your browser.",
  },
  {
    slug: "geeta-nityam",
    name: "Geeta Nityam",
    url: "https://geetanityam.com",
    status: "live",
    line: "The Bhagavad Gita, one verse a day by email.",
  },
];

/**
 * Products kept in the registry data but left off the site. Aback Jobs
 * (formerly Dronacharya) was hidden on 2026-11-15 and shown again after its
 * 2026-11-28 redesign.
 */
const hiddenProducts = new Set<string>([]);

/** The live products whose interfaces shaped Aback UI. */
export const products: Product[] = allProducts.filter(
  (product): product is Product =>
    "description" in product && product.status === "live" && !hiddenProducts.has(product.slug),
);

/** Products the registry names that are not live. No page may link to them. */
export const notLiveProducts = allProducts.filter((product) => product.status !== "live");

/** The live products /from-the-makers links to, in its two groups. */
const listed = allProducts.filter((product) => product.status === "live" && product.line !== undefined);

export const makersNext = listed
  .filter((product) => product.goNext !== undefined)
  .sort((a, b) => a.goNext! - b.goNext!);
export const makersAlso = listed.filter((product) => product.goNext === undefined);

/** The Aback Group sites that are not products. */
export const abackAi = { name: "Aback.ai", url: "https://aback.ai" };
export const abackGroup = products.find((product) => product.slug === "aback-group")!;

export function productName(slug: string) {
  return allProducts.find((product) => product.slug === slug)?.name ?? slug;
}

/** The products in a component's `usedIn` list that the site shows. */
export function shownUsedIn(usedIn: readonly string[] = []) {
  return usedIn.filter((slug) => products.some((product) => product.slug === slug));
}
