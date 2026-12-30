#!/usr/bin/env bun

/**
 * Writes a Markdown copy of every documentation page next to its HTML, so
 * /docs/theming has /docs/theming.md. Coding agents and people can read or
 * paste a page without its markup, and each page links to its copy.
 *
 * Runs after `next build`. Component and block pages come from the same data
 * as the page, because their code sits in tabs the HTML does not carry; every
 * other page is converted from its exported <main>.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM } from "jsdom";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

import { routes } from "../src/data/routes";
import { site } from "../src/data/site";
import { blockPageMarkdown, componentPageMarkdown } from "../src/lib/llms";
import { absoluteUrl } from "../src/lib/seo";

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "out");

const turndown = new TurndownService({
  headingStyle: "atx",
  codeBlockStyle: "fenced",
  bulletListMarker: "-",
  emDelimiter: "*",
});
turndown.use(gfm);
turndown.remove(["script", "style", "button", "form", "input", "select", "textarea", "iframe", "template", "noscript"]);
// Icons, step numbers, and prompts are decoration. Screen-reader text such as
// "(opens in a new tab)" describes the browser, not the content.
turndown.remove(
  (node) =>
    node.nodeName.toLowerCase() === "svg" ||
    node.getAttribute("aria-hidden") === "true" ||
    node.classList.contains("sr-only") ||
    node.hasAttribute("data-markdown-skip"),
);
turndown.addRule("links", {
  filter: (node) => node.nodeName === "A" && node.hasAttribute("href"),
  replacement: (content, node) => {
    const text = content.replace(/\s*\n+\s*/g, " ").trim();
    const href = (node as HTMLElement).getAttribute("href")!;
    if (!text || href.startsWith("#")) return text;
    return `[${text}](${href.startsWith("/") ? absoluteUrl(href) : href})`;
  },
});
// Highlighted code: one <pre> of coloured spans, with the language in the caption.
turndown.addRule("code", {
  filter: (node) => node.getAttribute("data-slot") === "code-block",
  replacement: (_content, node) => {
    const element = node as HTMLElement;
    const language = element.getAttribute("data-language") ?? "";
    const code = element.querySelector("pre")?.textContent ?? "";
    const name = element.querySelector("figcaption .font-mono")?.textContent;
    return `\n\n${name ? `\`${name}\`:\n\n` : ""}\`\`\`${language}\n${code.replace(/\n$/, "")}\n\`\`\`\n\n`;
  },
});

async function pageMarkdown(route: (typeof routes)[number]) {
  if (route.kind === "component") return componentPageMarkdown(route.path.split("/").pop()!);
  if (route.kind === "block") return blockPageMarkdown(route.path.split("/").pop()!);
  const file = path.join(out, `${route.path === "/" ? "/index" : route.path}.html`);
  const main = new JSDOM(await readFile(file, "utf8")).window.document.querySelector("main");
  if (!main) throw new Error(`${route.path} has no <main>.`);
  // Breadcrumbs and previous/next links repeat what the site index says.
  for (const nav of main.querySelectorAll("nav")) nav.remove();
  return turndown.turndown(main.innerHTML);
}

let count = 0;
for (const route of routes) {
  if (!route.markdown) continue;
  const front = [
    "---",
    `title: ${JSON.stringify(route.title)}`,
    `description: ${JSON.stringify(route.description)}`,
    `url: ${absoluteUrl(route.path)}`,
    `index: ${site.url}/llms.txt`,
    "---",
  ].join("\n");
  const body = (await pageMarkdown(route)).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!/^# /m.test(body)) throw new Error(`${route.path} has no top-level heading in its Markdown.`);
  const target = path.join(out, route.markdown);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, `${front}\n\n${body}\n`, "utf8");
  count += 1;
}
console.log(`Wrote ${count} Markdown pages.`);
