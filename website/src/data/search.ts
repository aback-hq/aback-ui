import type { SearchItem } from "@/lib/search-rank";

import { blocks } from "./blocks";
import { components } from "./component-catalog";
import { componentDocs } from "./component-docs";
import { posts } from "./posts";
import { guides } from "./site";
import { tools } from "./tools";

export type { SearchItem };

/** `value / onValueChange` documents two props; each is searchable on its own. */
function propNames(name: string) {
  return (componentDocs[name]?.api ?? [])
    .flatMap((row) => row.prop.split(/\s*[/,]\s*/))
    // "DialogContent size" names the part first.
    .map((prop) => prop.split(/\s+/).pop()!)
    .filter((prop) => /^[a-z][A-Za-z-]+$/.test(prop) && !["className", "children", "asChild"].includes(prop));
}

const componentItems: SearchItem[] = components.map((item) => ({
  title: item.title,
  description: item.description,
  href: `/docs/components/${item.name}`,
  group: item.categories?.[0] ?? "Components",
  keywords: item.keywords,
  props: propNames(item.name),
}));

const blockItems: SearchItem[] = blocks.map((block) => ({
  title: block.title,
  description: block.description,
  href: `/docs/blocks/${block.name}`,
  group: "Blocks",
  keywords: block.keywords,
}));

const docItems: SearchItem[] = [
  ...guides.map((item) => ({
    title: item.title,
    description: item.description ?? "",
    href: item.href,
    group: "Docs",
    keywords: item.keywords,
  })),
  {
    title: "Components",
    description: "Browse every Aback UI component with live previews and API notes.",
    href: "/docs/components",
    group: "Docs",
  },
  {
    title: "Blocks",
    description: "Complete sections: headers, pricing, FAQ, sign-in, settings, and more.",
    href: "/docs/blocks",
    group: "Docs",
    keywords: ["templates", "sections"],
  },
];

const resourceItems: SearchItem[] = [
  {
    title: "Theme generator",
    description: "Build a contrast-checked brand theme from one colour.",
    href: "/themes",
    group: "Tools",
    keywords: ["brand color", "palette", "customize"],
  },
  {
    title: "Colors",
    description: "Every Aback UI colour as HEX, RGB, HSL, and OKLCH.",
    href: "/colors",
    group: "Tools",
    keywords: ["colours", "palette", "swatches"],
  },
  ...tools.map((tool) => ({
    title: tool.title,
    description: tool.description,
    href: `/tools/${tool.slug}`,
    group: "Tools",
  })),
  ...posts.map((post) => ({
    title: post.title,
    description: post.description,
    href: `/blog/${post.slug}`,
    group: "Blog",
  })),
  { title: "About", description: "Why Aback UI exists and how it is maintained.", href: "/about", group: "Docs" },
];

/** Everything the site search can open. On a tie, the earlier entry is listed first. */
export const searchItems: SearchItem[] = [...componentItems, ...blockItems, ...docItems, ...resourceItems];
