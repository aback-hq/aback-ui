import { readFile } from "node:fs/promises";
import { homedir } from "node:os";
import path from "node:path";

import { existsPath, type PackageJson } from "./config.js";
import type { PackageManager } from "./types.js";

const LOCKFILES: ReadonlyArray<[file: string, packageManager: PackageManager]> = [
  ["bun.lock", "bun"],
  ["bun.lockb", "bun"],
  ["pnpm-lock.yaml", "pnpm"],
  ["yarn.lock", "yarn"],
  ["package-lock.json", "npm"],
];

/**
 * The project directory and the ones above it that can belong to the same
 * workspace, nearest first. Stops at the git root. Outside a git repository
 * it stops below the home directory, where a stray lockfile says nothing
 * about the project.
 */
export async function workspaceDirectories(root: string): Promise<string[]> {
  const directories: string[] = [];
  let current = path.resolve(root);
  for (;;) {
    if (directories.length > 0 && current === homedir()) break;
    directories.push(current);
    if (await existsPath(path.join(current, ".git"))) break;
    const parent = path.dirname(current);
    if (parent === current) break;
    current = parent;
  }
  return directories;
}

/** A package.json, or null when there is none or it cannot be parsed. */
async function readOptionalPackageJson(directory: string): Promise<PackageJson | null> {
  try {
    const parsed: unknown = JSON.parse(await readFile(path.join(directory, "package.json"), "utf8"));
    return parsed && typeof parsed === "object" ? (parsed as PackageJson) : null;
  } catch {
    return null;
  }
}

/** The lockfiles that cover a project: its own, or the nearest ones above it. */
export async function findLockfiles(
  root: string,
): Promise<{ directory: string; files: string[] } | null> {
  for (const directory of await workspaceDirectories(root)) {
    const files: string[] = [];
    for (const [file] of LOCKFILES) {
      if (await existsPath(path.join(directory, file))) files.push(file);
    }
    if (files.length > 0) return { directory, files };
  }
  return null;
}

/**
 * The package manager a project uses. In a workspace the lockfile and the
 * `packageManager` field usually sit in a parent directory, so the nearest
 * directory with either one decides. The field is an explicit choice, so it
 * wins over a lockfile beside it.
 */
export async function detectPackageManager(root: string): Promise<PackageManager> {
  for (const directory of await workspaceDirectories(root)) {
    const field = (await readOptionalPackageJson(directory))?.packageManager;
    const named = typeof field === "string" ? /^(bun|pnpm|yarn|npm)(?:@|$)/.exec(field) : null;
    if (named) return named[1] as PackageManager;

    for (const [file, packageManager] of LOCKFILES) {
      if (await existsPath(path.join(directory, file))) return packageManager;
    }
  }
  return "npm";
}

export interface DetectedVersion {
  /** The version as package.json declares it, for example `^4.1.0` or `catalog:`. */
  declared: string;
  /** Null when the declaration names no version and nothing is installed. */
  major: number | null;
}

/**
 * The major a range is pinned to, or null when it does not name just one, as
 * with `>=18`, `^18 || ^19`, `latest`, or a git URL.
 */
function majorFromRange(range: string): number | null {
  const version = range.replace(/^workspace:/, "").replace(/^npm:@?[^@]+@/, "").trim();
  if (version.includes("||")) return null;
  const match = /^[\^~=v]*(\d+)/.exec(version);
  return match ? Number(match[1]) : null;
}

/**
 * Look a package up in the `catalog` and `catalogs` of a pnpm-workspace.yaml
 * or a .yarnrc.yml. Both are flat maps of names to ranges, so indentation is
 * enough to read them and no YAML parser is needed.
 */
function yamlCatalogEntry(source: string, name: string, catalog: string): string | null {
  let section: string | null = null;
  let group: string | null = null;
  for (const line of source.split(/\r?\n/)) {
    const match = /^(\s*)(?:"([^"]+)"|'([^']+)'|([^\s#:'"][^:]*)):(?:\s+(.*))?$/.exec(line);
    if (!match) continue;
    const key = match[2] ?? match[3] ?? match[4] ?? "";
    const value = (match[5] ?? "").replace(/\s+#.*$/, "").trim().replace(/^(["'])(.*)\1$/, "$2");

    if (match[1] === "") {
      section = key;
      group = key === "catalog" ? "default" : null;
    } else if (section === "catalogs" && !value) {
      group = key;
    } else if (group === catalog && key === name && value) {
      return value;
    }
  }
  return null;
}

/** The range behind a `catalog:` declaration, from pnpm, Yarn, or Bun. */
async function resolveCatalog(root: string, name: string, declared: string): Promise<string | null> {
  const catalog = declared.slice("catalog:".length).trim() || "default";
  for (const directory of await workspaceDirectories(root)) {
    for (const file of ["pnpm-workspace.yaml", ".yarnrc.yml"]) {
      const source = await readFile(path.join(directory, file), "utf8").catch(() => null);
      const range = source ? yamlCatalogEntry(source, name, catalog) : null;
      if (range) return range;
    }

    const pkg = await readOptionalPackageJson(directory);
    for (const holder of [pkg, pkg?.workspaces] as Array<Record<string, unknown> | undefined>) {
      const catalogs = holder?.catalogs as Record<string, Record<string, string>> | undefined;
      const entries =
        catalogs?.[catalog] ??
        (catalog === "default" ? (holder?.catalog as Record<string, string> | undefined) : undefined);
      if (typeof entries?.[name] === "string") return entries[name];
    }
  }
  return null;
}

/**
 * Which major version of a dependency a project uses, or null when its
 * package.json does not declare it. A declaration that names no single major
 * (`catalog:`, `workspace:*`, `latest`) is answered by what is installed, and
 * then by the workspace catalog.
 */
export async function detectVersion(
  root: string,
  pkg: PackageJson,
  name: string,
): Promise<DetectedVersion | null> {
  const declared = pkg.dependencies?.[name] ?? pkg.devDependencies?.[name];
  if (!declared) return null;

  const pinned = majorFromRange(declared);
  if (pinned !== null) return { declared, major: pinned };

  for (const directory of await workspaceDirectories(root)) {
    const installed = await readOptionalPackageJson(path.join(directory, "node_modules", name));
    const match = /^(\d+)\./.exec(String(installed?.version ?? ""));
    if (match) return { declared, major: Number(match[1]) };
  }

  const range = declared.startsWith("catalog:") ? await resolveCatalog(root, name, declared) : null;
  return { declared, major: range ? majorFromRange(range) : null };
}
