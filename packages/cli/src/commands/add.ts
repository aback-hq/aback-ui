import path from "node:path";

import { findProjectRoot, loadConfig, resolveInstallLayout } from "../config.js";
import { commandError } from "../errors.js";
import {
  installDependencies,
  writeItemFiles,
  type DependencyCommand,
  type InstallDependenciesOptions,
} from "../install.js";
import type { Logger } from "../logger.js";
import type { Prompter } from "../prompt.js";
import { createRegistryClient } from "../registry.js";
import type { FileWriteResult, OverwriteMode, RegistryFetch } from "../types.js";
import { detectPackageManager } from "../workspace.js";

export interface AddCommandOptions {
  cwd: string;
  items: string[];
  yes?: boolean;
  overwrite?: boolean;
  noOverwrite?: boolean;
  noInstall?: boolean;
  dryRun?: boolean;
  registry?: string;
  logger: Logger;
  prompter: Prompter;
  fetchImpl?: RegistryFetch;
  installPackages?: (options: InstallDependenciesOptions) => Promise<void>;
}

export async function runAdd(options: AddCommandOptions): Promise<number> {
  const { logger } = options;
  if (options.items.length === 0) {
    throw commandError("Name at least one component, for example: aback-ui add button");
  }

  const projectRoot = await findProjectRoot(options.cwd);
  if (!projectRoot) {
    throw commandError(
      `No package.json found from ${options.cwd}. Run this inside the project you want to edit.`,
    );
  }

  const config = await loadConfig(projectRoot);
  if (!config) {
    throw commandError("No aback-ui.json found. Run `aback-ui init` first.");
  }

  const client = createRegistryClient({ ...options, cwd: projectRoot, projectRoot, config });

  logger.step(`Resolving ${options.items.length} item(s)`);
  const items = await client.collect(options.items);
  const { dirs, aliases, unresolved } = await resolveInstallLayout(projectRoot, config);
  if (unresolved.length > 0) {
    logger.warn(
      `No path mapping covers ${unresolved.map(({ configured }) => `"${configured}"`).join(", ")} from aback-ui.json. ` +
        `Using ${unresolved.map(({ used }) => used).join(", ")} instead.`,
    );
  }

  const overwrite: OverwriteMode = options.overwrite
    ? "always"
    : options.noOverwrite || options.yes
      ? "never"
      : "prompt";

  const results = await writeItemFiles({
    items,
    projectRoot,
    dirs,
    aliases,
    overwrite,
    dryRun: options.dryRun,
    log: logger,
    prompt: options.prompter,
  });

  const install = options.installPackages ?? installDependencies;
  await install({
    cwd: projectRoot,
    packageManager: await detectPackageManager(projectRoot),
    dependencies: [...new Set(items.flatMap((item) => item.dependencies ?? []))].sort(),
    devDependencies: [...new Set(items.flatMap((item) => item.devDependencies ?? []))].sort(),
    noInstall: options.noInstall,
    dryRun: options.dryRun,
    log: logger,
  });

  const written = results.filter((result) => result.status === "written").length;
  const kept = results.filter((result) => result.status === "skipped").length;

  logger.raw("");
  if (options.dryRun) {
    logger.info(`Dry run, nothing was written: ${describeResults(results)}.`);
    return 0;
  }

  logger.success(
    `Installed ${items.map((item) => item.name).join(", ")} (${written} file${written === 1 ? "" : "s"} written${kept ? `, ${kept} kept` : ""}).`,
  );

  for (const item of items) {
    if (item.docs) logger.dim(`  ${item.docs}`);
  }

  return 0;
}

/** "2 new, 1 replaced, 1 to confirm", leaving out what did not happen. */
function describeResults(results: FileWriteResult[]): string {
  const labels = new Map<string, number>();
  for (const { status, existed } of results) {
    const label = {
      written: existed ? "replaced" : "new",
      skipped: "kept",
      undecided: "to confirm",
      unchanged: "unchanged",
    }[status];
    labels.set(label, (labels.get(label) ?? 0) + 1);
  }
  return [...labels].map(([label, total]) => `${total} ${label}`).join(", ");
}

export function describeInstallCommand(command: DependencyCommand): string {
  return `${path.basename(command.command)} ${command.args.join(" ")}`;
}
