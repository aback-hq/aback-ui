import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { abackAi, abackGroup, makersAlso, makersNext, notLiveProducts, products } from "@/data/products";
import { site } from "@/data/site";

/**
 * The links to other Aback products must be followed by search engines, and
 * the page that carries them must be indexable. This reads the exported files
 * as a crawler gets them, before any JavaScript runs.
 */

const PAGE = "/from-the-makers";
const out = path.resolve(process.cwd(), "out");

function read(file: string) {
  const full = path.join(out, file);
  if (!existsSync(full)) throw new Error(`${full} is missing. Run "bun run build" in website/ first.`);
  return readFileSync(full, "utf8");
}

const parse = (file: string) => new DOMParser().parseFromString(read(file), "text/html");
const makers = parse("from-the-makers.html");
const home = parse("index.html");

const pageSites = [...makersNext, ...makersAlso, abackAi, abackGroup];

const externalLinks = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLAnchorElement>("a[href]")].filter((link) =>
    /^(https?:)?\/\//.test(link.getAttribute("href")!),
  );

/** Every link in `root` to exactly this address. */
const linksTo = (root: ParentNode, url: string) =>
  externalLinks(root).filter((link) => link.getAttribute("href") === url);

function expectFollowed(link: HTMLAnchorElement) {
  const html = link.outerHTML.slice(0, 200);
  const rel = (link.getAttribute("rel") ?? "").toLowerCase().split(/\s+/);
  for (const banned of ["nofollow", "sponsored", "ugc", "dofollow"]) expect(rel, html).not.toContain(banned);
  expect(link.hasAttribute("onclick"), html).toBe(false);
  // Hidden markup would mean the link only appears once a script moves it.
  expect(link.closest("[hidden], noscript"), html).toBeNull();
}

/** Whether a robots.txt or _headers path pattern covers the page. */
function covers(pattern: string, anchoredEnd: boolean) {
  const source = pattern
    .replace(/[.+?^{}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\$(?!$)/g, "\\$");
  return new RegExp(`^${source}${anchoredEnd ? "$" : ""}`).test(PAGE);
}

const blocksIndexing = /noindex|nofollow|none/i;

describe("links to other Aback products in the built HTML", () => {
  it("lists every site on the page once, with its name as the link text", () => {
    const links = externalLinks(makers.querySelector("main")!);
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual(
      pageSites.map(({ name, url }) => [name, url]),
    );
    links.forEach(expectFollowed);
  });

  it("uses final addresses: https, no www, no path, query, or fragment", () => {
    for (const { url } of [...pageSites, ...products]) {
      const { protocol, hostname, origin } = new URL(url);
      expect(protocol, url).toBe("https:");
      expect(hostname, url).not.toMatch(/^www\./);
      expect(origin, url).toBe(url);
    }
  });

  it("follows the footer's product links, and links to the page", () => {
    for (const page of [makers, home]) {
      const footer = page.querySelector("footer")!;
      for (const { url } of products) {
        const links = linksTo(footer, url);
        expect(links, url).toHaveLength(1);
        links.forEach(expectFollowed);
      }
      expect(footer.querySelector(`a[href="${PAGE}"]`)?.textContent).toBe("From the makers");
    }
  });

  it("follows the home page's product links, and links the section to the page", () => {
    const section = home.querySelector('section[aria-labelledby="products-heading"]')!;
    for (const { url } of products) {
      const links = linksTo(section, url);
      expect(links, url).toHaveLength(1);
      links.forEach(expectFollowed);
    }
    expect(section.querySelector(`a[href="${PAGE}"]`)).not.toBeNull();
  });

  it("links to no product that is not live, on any page", () => {
    const pages = readdirSync(out, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".html"));
    expect(pages.length).toBeGreaterThan(100);
    for (const { url } of notLiveProducts) {
      expect(pages.filter((file) => read(file).includes(`href="${url}`)), url).toEqual([]);
    }
  });
});

describe(`${PAGE} is indexable`, () => {
  it("has one h1 and is canonical to itself", () => {
    expect([...makers.querySelectorAll("h1")].map((h1) => h1.textContent)).toEqual(["From the makers of Aback UI"]);
    const canonical = [...makers.querySelectorAll('link[rel="canonical"]')].map((link) => link.getAttribute("href"));
    expect(canonical).toEqual([`${site.url}${PAGE}`]);
  });

  it("has no noindex or nofollow in its robots meta tags", () => {
    for (const meta of makers.querySelectorAll("meta[name]")) {
      if (!/^(robots|.*bot)$/i.test(meta.getAttribute("name")!)) continue;
      expect(meta.getAttribute("content"), meta.outerHTML).not.toMatch(blocksIndexing);
    }
  });

  it("gets no X-Robots-Tag that blocks indexing", () => {
    let applies = false;
    for (const line of read("_headers").split("\n")) {
      if (/^\S/.test(line) && !line.startsWith("#")) applies = covers(line.trim(), true);
      if (applies && /^\s+x-robots-tag\s*:/i.test(line)) expect(line).not.toMatch(blocksIndexing);
    }
  });

  it("is not disallowed in robots.txt", () => {
    const rules = [...read("robots.txt").matchAll(/^\s*disallow\s*:[ \t]*(\S+)/gim)].map((match) => match[1]!);
    expect(rules.filter((rule) => covers(rule, false))).toEqual([]);
  });

  it("is in the sitemap", () => {
    expect(read("sitemap.xml")).toContain(`<loc>${site.url}${PAGE}</loc>`);
  });
});

// Needs the network, so it runs only through `bun run test:links`.
describe.runIf(process.env.CHECK_LINKS)("live addresses", () => {
  it.each(pageSites.map(({ name, url }) => [name, url]))("%s answers 200 without a redirect", async (_name, url) => {
    const response = await fetch(url, { redirect: "manual" });
    expect(response.status, url).toBe(200);
  });
});
