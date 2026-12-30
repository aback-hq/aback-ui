import { existsPath, findProjectRoot, loadConfig, resolveInstallLayout } from "../config.js";
import { commandError } from "../errors.js";
import { diffItems, trimDiff, type FileDiff } from "../diff.js";
import type { Logger } from "../logger.js";
import { resolveTargetPath } from "../paths.js";
import { createRegistryClient } from "../registry.js";
import type { InstallDirs, RegistryFetch, RegistryItem } from "../types.js";

export interface DiffCommandOptions {
  cwd: string;
  items: string[];
  all?: boolean;
  json?: boolean;
  registry?: string;
  logger: Logger;
  fetchImpl?: RegistryFetch;
}

/** What `--all` covers. The theme is left out: it is meant to be edited. */
const COMPARED_TYPES = new Set(["registry:ui", "registry:block", "registry:lib"]);

async function isInstalled(
  item: RegistryItem,
  dirs: InstallDirs,
  projectRoot: string,
): Promise<boolean> {
  for (const file of item.files) {
    if (await existsPath(resolveTargetPath(file.target ?? file.path, dirs, projectRoot))) return true;
  }
  return false;
}

export async function runDiff(options: DiffCommandOptions): Promise<number> {
  if (options.items.length === 0 && !options.all) {
    throw commandError(
      "Name the items to compare, or pass --all to compare every installed item, for example: aback-ui diff button",
    );
  }

  const projectRoot = await findProjectRoot(options.cwd);
  if (!projectRoot) {
    throw commandError(`No package.json found from ${options.cwd}.`);
  }
  const config = await loadConfig(projectRoot);
  if (!config) {
    throw commandError("No aback-ui.json found. Run `aback-ui init` first.");
  }

  const client = createRegistryClient({ ...options, cwd: projectRoot, projectRoot, config });
  const { dirs, aliases } = await resolveInstallLayout(projectRoot, config);

  let items: RegistryItem[] = [];
  if (options.all) {
    const index = await client.index();
    for (const { name, type } of index.items) {
      if (!COMPARED_TYPES.has(type)) continue;
      const item = await client.item(name);
      if (await isInstalled(item, dirs, projectRoot)) items.push(item);
    }
  } else {
    items = await Promise.all(options.items.map((specifier) => client.item(specifier)));
  }

  if (!options.json) {
    if (items.length === 0) {
      options.logger.info("Nothing from the registry is installed yet.");
      options.logger.dim("Install a component with: aback-ui add button");
      return 0;
    }
    options.logger.step(
      `Comparing ${items.length}${options.all ? " installed" : ""} item(s) with the registry`,
    );
  }

  const results = await diffItems({ projectRoot, dirs, aliases, items });

  if (options.json) {
    options.logger.raw(
      JSON.stringify(
        results.map((result) => ({
          item: result.item,
          target: result.target,
          status: result.status,
          changes: result.lines.filter((line) => line.type !== "context").length,
        })),
        null,
        2,
      ),
    );
    return 0;
  }

  const changed = results.filter((result) => result.status !== "unchanged");
  if (changed.length === 0) {
    options.logger.success("Installed files match the registry.");
    return 0;
  }

  for (const result of results) {
    if (result.status === "unchanged") continue;
    options.logger.raw("");
    options.logger.raw(
      `${result.target}${result.status === "missing" ? " (missing)" : ""}`,
    );

    if (result.status === "missing") {
      options.logger.warn("The registry file is not installed. Run `aback-ui add` to add it.");
      continue;
    }

    printDiff(result, options.logger);
  }

  options.logger.raw("");
  options.logger.info(
    `${changed.length} of ${results.length} file(s) differ. "-" is your file, "+" is the registry version.`,
  );
  return 0;
}

function printDiff(result: FileDiff, logger: Logger) {
  for (const line of trimDiff(result.lines)) {
    if (line === "gap") {
      logger.dim("  …");
    } else if (line.type === "add") {
      logger.raw(`  + ${line.text}`);
    } else if (line.type === "remove") {
      logger.raw(`  - ${line.text}`);
    } else {
      logger.dim(`    ${line.text}`);
    }
  }
}
