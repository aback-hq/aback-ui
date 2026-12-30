import { findProjectConfig } from "../config.js";
import type { Logger } from "../logger.js";
import { createRegistryClient } from "../registry.js";
import type { RegistryFetch } from "../types.js";

export interface ViewCommandOptions {
  item: string;
  cwd: string;
  registry?: string;
  json?: boolean;
  logger: Logger;
  fetchImpl?: RegistryFetch;
}

export async function runView(options: ViewCommandOptions): Promise<number> {
  const client = createRegistryClient({ ...options, ...(await findProjectConfig(options.cwd)) });

  const item = await client.item(options.item);
  if (options.json) {
    options.logger.raw(JSON.stringify(item, null, 2));
    return 0;
  }

  const { logger } = options;
  logger.raw(item.title ?? item.name);
  logger.dim(`${item.name} · ${item.type}`);
  logger.raw("");
  logger.raw(item.description ?? "No description.");
  logger.raw("");

  const sections: Array<[string, string]> = [];
  if (item.categories?.length) sections.push(["Categories", item.categories.join(", ")]);
  if (item.keywords?.length) sections.push(["Also known as", item.keywords.join(", ")]);
  if (item.dependencies?.length) sections.push(["Dependencies", item.dependencies.join(", ")]);
  if (item.devDependencies?.length) {
    sections.push(["Dev dependencies", item.devDependencies.join(", ")]);
  }
  if (item.registryDependencies?.length) {
    const names = item.registryDependencies.map((dependency) =>
      dependency.replace(/^https:\/\/abackui\.com\/r\/([a-z0-9-]+)\.json$/, "$1"),
    );
    sections.push(["Builds on", names.join(", ")]);
  }
  if (item.docs) sections.push(["Docs", item.docs]);

  for (const [label, value] of sections) {
    logger.raw(`${label.padEnd(20)} ${value}`);
  }

  logger.raw("");
  logger.raw("Files");
  for (const file of item.files) {
    logger.raw(`  ${file.target ?? file.path}`);
  }

  return 0;
}
