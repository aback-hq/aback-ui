import { spawnSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { ensureDirectory, existsPath } from "./config.js";
import { normalizeNewlines, projectContent } from "./imports.js";
import type { Logger } from "./logger.js";
import { commandLine, isPackageSpec } from "./packages.js";
import { relativeImport, resolveTargetPath, toPosix } from "./paths.js";
import type { Prompter } from "./prompt.js";
import { findTheme } from "./stylesheet.js";
import type {
  FileWriteResult,
  ImportAliases,
  InstallDirs,
  OverwriteMode,
  PackageManager,
  RegistryItem,
} from "./types.js";

export interface WriteOptions {
  items: RegistryItem[];
  projectRoot: string;
  dirs: InstallDirs;
  aliases: ImportAliases;
  overwrite?: OverwriteMode;
  dryRun?: boolean;
  log: Logger;
  prompt: Prompter;
}

/**
 * Write every registry file into the project. Existing files are kept unless
 * the caller explicitly allows overwriting, so a local edit is never lost
 * silently. A dry run takes the same decisions and reports them instead.
 */
export async function writeItemFiles({
  items,
  projectRoot,
  dirs,
  aliases,
  overwrite = "prompt",
  dryRun = false,
  log,
  prompt,
}: WriteOptions): Promise<FileWriteResult[]> {
  // Resolve every target first: one that escapes the project must stop the
  // install before any other file is written.
  const files = items.flatMap((item) =>
    item.files.map((file) => ({
      item: item.name,
      absolutePath: resolveTargetPath(file.target ?? file.path, dirs, projectRoot),
      content: projectContent(file, aliases),
    })),
  );

  const results: FileWriteResult[] = [];
  for (const { item, absolutePath, content } of files) {
    const target = toPosix(path.relative(projectRoot, absolutePath));
    const existing = (await existsPath(absolutePath)) ? await readFile(absolutePath, "utf8") : null;
    const existed = existing !== null;
    const record = (status: FileWriteResult["status"]) => {
      results.push({ item, target, absolutePath, status, existed });
    };

    if (existed && normalizeNewlines(existing) === normalizeNewlines(content)) {
      record("unchanged");
      continue;
    }

    if (existed && overwrite !== "always") {
      // With nobody to answer, the prompt takes its default and keeps the file.
      const asks = overwrite === "prompt" && prompt.interactive !== false;
      if (dryRun) {
        log.warn(
          asks
            ? `${target} already exists. A real run would ask before replacing it.`
            : `Would keep existing ${target}.`,
        );
        record(asks ? "undecided" : "skipped");
        continue;
      }
      const replace =
        overwrite === "prompt" &&
        (await prompt.confirm(
          `${target} already exists. Replace it with the registry version?`,
          false,
        ));
      if (!replace) {
        log.warn(`Kept existing ${target}.`);
        record("skipped");
        continue;
      }
    }

    if (dryRun) {
      log.info(`Would ${existed ? "replace" : "write"} ${target}`);
    } else {
      await ensureDirectory(path.dirname(absolutePath));
      await writeFile(absolutePath, content, "utf8");
      log.success(`${existed ? "Replaced" : "Wrote"} ${target}`);
    }
    record("written");
  }

  return results;
}

export interface DependencyCommand {
  command: string;
  args: string[];
}

export function dependencyCommand(
  packageManager: PackageManager,
  packages: string[],
  dev: boolean,
): DependencyCommand {
  switch (packageManager) {
    case "bun":
      return { command: "bun", args: ["add", ...(dev ? ["-d"] : []), ...packages] };
    case "pnpm":
      return { command: "pnpm", args: ["add", ...(dev ? ["-D"] : []), ...packages] };
    case "yarn":
      return { command: "yarn", args: ["add", ...(dev ? ["-D"] : []), ...packages] };
    case "npm":
    default:
      return { command: "npm", args: ["install", ...(dev ? ["--save-dev"] : []), ...packages] };
  }
}

/**
 * How to start a package manager on a platform. On Windows npm, pnpm, and Yarn
 * are `.cmd` files, which Node only runs through a shell. The shell gets one
 * finished command line, and every package in it has to match the allow list
 * in packages.ts, so a registry item cannot add a command of its own.
 */
export function spawnCommand(
  { command, args }: DependencyCommand,
  platform: NodeJS.Platform = process.platform,
): DependencyCommand & { shell: boolean } {
  return platform === "win32"
    ? { command: commandLine(command, args), args: [], shell: true }
    : { command, args, shell: false };
}

type CommandRunner = (
  command: string,
  args: string[],
  options: { cwd: string; stdio: "inherit"; shell: boolean },
) => { status: number | null; error?: Error };

export interface InstallDependenciesOptions {
  cwd: string;
  packageManager: PackageManager;
  dependencies?: string[];
  devDependencies?: string[];
  noInstall?: boolean;
  dryRun?: boolean;
  log: Logger;
  runner?: CommandRunner;
  platform?: NodeJS.Platform;
}

export async function installDependencies({
  cwd,
  packageManager,
  dependencies = [],
  devDependencies = [],
  noInstall = false,
  dryRun = false,
  log,
  runner = spawnSync,
  platform = process.platform,
}: InstallDependenciesOptions): Promise<void> {
  const invalid = [...dependencies, ...devDependencies].find((name) => !isPackageSpec(name));
  if (invalid !== undefined) {
    throw new Error(`Refusing to install ${JSON.stringify(invalid)}: not an npm package name.`);
  }

  const groups: Array<{ packages: string[]; dev: boolean }> = [
    { packages: [...new Set(dependencies)].sort(), dev: false },
    { packages: [...new Set(devDependencies)].sort(), dev: true },
  ];

  for (const group of groups) {
    if (group.packages.length === 0) continue;
    const install = dependencyCommand(packageManager, group.packages, group.dev);
    const printable = commandLine(install.command, install.args);

    if (noInstall || dryRun) {
      log.info(`${noInstall ? "Install dependencies with" : "Would run"}: ${printable}`);
      continue;
    }

    log.step(`Installing ${group.packages.length} package(s) with ${packageManager}`);
    const { command, args, shell } = spawnCommand(install, platform);
    const result = runner(command, args, { cwd, stdio: "inherit", shell });
    if (result.error) {
      throw new Error(
        `Could not start ${packageManager} (${result.error.message}). Install the packages yourself with: ${printable}`,
      );
    }
    if (result.status !== 0) {
      throw new Error(
        `Dependency installation failed (${printable}). Run it manually to see the full output.`,
      );
    }
  }
}

export interface ThemeImportOptions {
  cssFile: string;
  themeFile: string;
  dryRun?: boolean;
  log: Logger;
}

/**
 * Insert the theme import directly after the Tailwind import so theme
 * variables exist before any utility is generated.
 */
export async function ensureThemeImport({
  cssFile,
  themeFile,
  dryRun = false,
  log,
}: ThemeImportOptions): Promise<"added" | "present" | "missing"> {
  if (!(await existsPath(cssFile))) return "missing";

  const content = await readFile(cssFile, "utf8");
  const specifier = relativeImport(cssFile, themeFile);
  if (await findTheme(cssFile)) return "present";

  const importLine = `@import "${specifier}";`;
  const tailwind = /^[ \t]*@import\s+["']tailwindcss(?:\/[^"']*)?["'];?[^\n]*\n?/m.exec(content);

  let next: string;
  if (tailwind) {
    const index = tailwind.index + tailwind[0].length;
    const before = content.slice(0, index);
    next = `${before}${before.endsWith("\n") ? "" : "\n"}${importLine}\n${content.slice(index)}`;
  } else {
    next = `${importLine}\n${content}`;
  }

  if (!dryRun) await writeFile(cssFile, next, "utf8");
  log.success(
    `${dryRun ? "Would add" : "Added"} the Aback theme import to ${toPosix(path.basename(cssFile))}`,
  );
  return "added";
}
