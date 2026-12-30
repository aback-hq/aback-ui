import { findProjectConfig } from "../config.js";
import type { Logger } from "../logger.js";
import { createRegistryClient } from "../registry.js";
import { didYouMean, suggestItems } from "../suggest.js";
import type { RegistryFetch, RegistryIndexItem } from "../types.js";

export interface ListCommandOptions {
  cwd: string;
  registry?: string;
  query?: string;
  json?: boolean;
  logger: Logger;
  fetchImpl?: RegistryFetch;
}

export async function runList(options: ListCommandOptions): Promise<number> {
  const client = createRegistryClient({ ...options, ...(await findProjectConfig(options.cwd)) });

  const index = await client.index();
  const terms = (options.query ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const text = (item: RegistryIndexItem) =>
    [item.name, item.title, item.description, ...(item.categories ?? [])].join(" ").toLowerCase();
  const otherNames = (item: RegistryIndexItem) => (item.keywords ?? []).join(" ").toLowerCase();
  const items = index.items.filter((item) =>
    terms.every((term) => text(item).includes(term) || otherNames(item).includes(term)),
  );

  if (options.json) {
    options.logger.raw(JSON.stringify(items, null, 2));
    return 0;
  }

  if (items.length === 0) {
    const suggestions = suggestItems(options.query ?? "", index.items);
    options.logger.warn(`No registry items matched "${options.query}".${didYouMean(suggestions)}`);
    return 1;
  }

  const width = Math.min(
    30,
    Math.max(...items.map((item) => item.name.length)),
  );

  const groups = new Map<string, RegistryIndexItem[]>();
  for (const item of items) {
    const group = item.categories?.[0] ?? (item.type === "registry:ui" ? "Components" : "Other");
    const list = groups.get(group) ?? [];
    list.push(item);
    groups.set(group, list);
  }

  for (const group of [...groups.keys()].sort((a, b) => a.localeCompare(b))) {
    const list = groups.get(group) ?? [];
    options.logger.raw(`${group} (${list.length})`);
    for (const item of list.sort((a, b) => a.title.localeCompare(b.title))) {
      // Say why an item is here when only one of its other names matched.
      const hidden = terms.filter((term) => !text(item).includes(term));
      const alsoKnownAs = (item.keywords ?? []).filter((keyword) =>
        hidden.some((term) => keyword.toLowerCase().includes(term)),
      );
      options.logger.raw(
        `  ${item.name.padEnd(width)}  ${item.description}${alsoKnownAs.length > 0 ? ` (also: ${alsoKnownAs.join(", ")})` : ""}`,
      );
    }
    options.logger.raw("");
  }

  options.logger.dim(
    `${items.length} item${items.length === 1 ? "" : "s"}. Install with: aback-ui add <name>. Details: aback-ui view <name>`,
  );
  return 0;
}
