import { access, mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";

import type { AbackConfig, ImportAliases, InstallDirs } from "./types.js";

export interface PackageJson {
  name?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  packageManager?: string;
  [key: string]: unknown;
}

export interface TsconfigPaths {
  /** Absolute directory the path targets are relative to. */
  base: string;
  paths: Record<string, string[]>;
}

export interface AliasInfo {
  /** The alias prefix, including the trailing slash, for example `@/`. */
  prefix: string;
  /** Absolute directory the alias resolves to. */
  base: string;
  /** Every raw path mapping from tsconfig, for custom alias lookups. */
  paths: Record<string, string[]>;
}

export class ConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigError";
  }
}

async function exists(file: string): Promise<boolean> {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

export async function existsPath(file: string): Promise<boolean> {
  return exists(file);
}

/** Walk upward from `start` until a package.json is found. */
export async function findProjectRoot(start: string): Promise<string | null> {
  let current = path.resolve(start);
  for (;;) {
    if (await exists(path.join(current, "package.json"))) return current;
    const parent = path.dirname(current);
    if (parent === current) return null;
    current = parent;
  }
}

export async function readPackageJson(root: string): Promise<PackageJson> {
  const file = path.join(root, "package.json");
  try {
    return JSON.parse(await readFile(file, "utf8")) as PackageJson;
  } catch (error) {
    throw new ConfigError(`Could not read ${file}: ${(error as Error).message}`);
  }
}

export function detectFramework(pkg: PackageJson): "next" | "vite" | "remix" | "astro" | "unknown" {
  const dependencies = { ...pkg.dependencies, ...pkg.devDependencies };
  if (dependencies.next) return "next";
  if (dependencies["@remix-run/react"]) return "remix";
  if (dependencies.astro) return "astro";
  if (dependencies.vite) return "vite";
  return "unknown";
}

export async function detectSrcDir(root: string): Promise<string> {
  const candidates = [
    "src/app",
    "src/pages",
    "src/components",
    "src/lib",
    "src/routes",
    // A new Vite app has none of those directories yet, only its entry files.
    "src/main.tsx",
    "src/main.jsx",
    "src/index.css",
  ];
  for (const candidate of candidates) {
    if (await exists(path.join(root, candidate))) return "src";
  }
  return "";
}

/**
 * Strip comments and trailing commas from a JSON-with-comments file. The scan
 * skips over strings, because tsconfig paths such as "@/*" and "**\/*.ts"
 * look like comment markers.
 */
export function parseJsonc(source: string): unknown {
  let output = "";
  let index = source.charCodeAt(0) === 0xfeff ? 1 : 0;
  while (index < source.length) {
    const char = source[index];
    const next = source[index + 1];
    if (char === '"') {
      let end = index + 1;
      while (end < source.length && source[end] !== '"') {
        end += source[end] === "\\" ? 2 : 1;
      }
      output += source.slice(index, end + 1);
      index = end + 1;
    } else if (char === "/" && next === "/") {
      while (index < source.length && source[index] !== "\n") index += 1;
    } else if (char === "/" && next === "*") {
      const end = source.indexOf("*/", index + 2);
      index = end === -1 ? source.length : end + 2;
    } else if (char === "}" || char === "]") {
      output = output.replace(/,\s*$/, "");
      output += char;
      index += 1;
    } else {
      output += char;
      index += 1;
    }
  }
  return JSON.parse(output);
}

interface TsconfigFile {
  extends?: string | string[];
  references?: Array<{ path?: string }>;
  compilerOptions?: { baseUrl?: string; paths?: Record<string, string[]> };
}

/** The alias settings of one tsconfig after its `extends` chain is applied. */
interface TsconfigAliases {
  baseUrl?: string;
  paths?: Record<string, string[]>;
  /** Directory of the file that declared `paths`. */
  pathsDirectory?: string;
}

async function isFile(file: string): Promise<boolean> {
  try {
    return (await stat(file)).isFile();
  } catch {
    return false;
  }
}

async function firstFile(candidates: string[]): Promise<string | null> {
  for (const candidate of candidates) {
    if (await isFile(candidate)) return candidate;
  }
  return null;
}

async function readTsconfigFile(file: string, root: string): Promise<TsconfigFile> {
  try {
    return (parseJsonc(await readFile(file, "utf8")) ?? {}) as TsconfigFile;
  } catch (error) {
    throw new ConfigError(
      `Could not read ${path.relative(root, file) || file}: ${(error as Error).message}`,
    );
  }
}

/** Find the file an `extends` entry names, or null when it is not installed. */
async function resolveExtends(specifier: string, from: string): Promise<string | null> {
  if (/^\.\.?(?:[\\/]|$)/.test(specifier) || path.isAbsolute(specifier)) {
    const target = path.resolve(path.dirname(from), specifier);
    return firstFile([target, `${target}.json`]);
  }

  // A package: `@tsconfig/next`, `@acme/tsconfig/react.json`, `astro/tsconfigs/base`.
  let directory = path.dirname(from);
  for (;;) {
    const target = path.join(directory, "node_modules", specifier);
    const found = await firstFile([target, `${target}.json`, path.join(target, "tsconfig.json")]);
    if (found) return found;
    const parent = path.dirname(directory);
    if (parent === directory) break;
    directory = parent;
  }

  // A package that maps its configs through `exports`.
  try {
    const resolved = createRequire(from).resolve(specifier);
    return resolved.endsWith(".json") ? resolved : null;
  } catch {
    return null;
  }
}

/** Read one tsconfig the way TypeScript does: parents first, then its own options. */
async function loadTsconfigAliases(
  file: string,
  root: string,
  seen: ReadonlySet<string> = new Set(),
): Promise<TsconfigAliases> {
  if (seen.has(file)) return {};
  const chain = new Set([...seen, file]);
  const parsed = await readTsconfigFile(file, root);
  const directory = path.dirname(file);

  let result: TsconfigAliases = {};
  for (const specifier of [parsed.extends ?? []].flat()) {
    const parent = await resolveExtends(specifier, file);
    if (parent) result = { ...result, ...(await loadTsconfigAliases(parent, root, chain)) };
  }

  const { baseUrl, paths } = parsed.compilerOptions ?? {};
  if (baseUrl !== undefined) result.baseUrl = path.resolve(directory, baseUrl);
  if (paths) {
    result.paths = paths;
    result.pathsDirectory = directory;
  }
  return result;
}

/**
 * The path aliases of a project. They can sit in tsconfig.json itself, in a
 * file it extends, or in a project it references, which is where the Vite
 * templates keep them (tsconfig.app.json).
 */
export async function readTsconfig(root: string): Promise<TsconfigPaths> {
  const file = await firstFile(["tsconfig.json", "jsconfig.json"].map((name) => path.join(root, name)));
  if (!file) return { base: root, paths: {} };

  async function pathsFrom(config: string): Promise<TsconfigPaths> {
    const loaded = await loadTsconfigAliases(config, root);
    const paths: Record<string, string[]> = {};
    for (const [key, targets] of Object.entries(loaded.paths ?? {})) {
      // ${configDir} is the directory of the config that was opened, not of
      // the shared one that uses it.
      paths[key] = targets.map((target) => target.replace("${configDir}", path.dirname(config)));
    }
    return { base: loaded.baseUrl ?? loaded.pathsDirectory ?? root, paths };
  }

  const own = await pathsFrom(file);
  if (detectAlias(own, root)) return own;

  for (const reference of (await readTsconfigFile(file, root)).references ?? []) {
    if (!reference.path) continue;
    const target = path.resolve(root, reference.path);
    const config = await firstFile([target, path.join(target, "tsconfig.json")]);
    // A reference to another package in a workspace has its own aliases.
    if (!config || (await findProjectRoot(path.dirname(config))) !== root) continue;
    const referenced = await pathsFrom(config);
    if (detectAlias(referenced, root)) return referenced;
  }
  return own;
}

function isInside(root: string, candidate: string): boolean {
  const relative = path.relative(root, candidate);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

/**
 * Resolve a path alias such as `@/components/ui` against the tsconfig paths.
 * Returns null when the alias has no mapping or escapes the project.
 */
export function resolveAlias(
  alias: string,
  tsconfig: TsconfigPaths,
  root: string,
): { absolute: string; prefix: string } | null {
  let best: { key: string; target: string } | null = null;

  for (const [key, targets] of Object.entries(tsconfig.paths)) {
    const target = targets[0];
    if (!target) continue;
    if (key.endsWith("/*")) {
      const keyPrefix = key.slice(0, -1); // keep the trailing slash
      // `@ui` names the directory that `@ui/*` maps into.
      if (!`${alias}/`.startsWith(keyPrefix)) continue;
      if (best && best.key.length >= key.length) continue;
      best = { key, target };
    } else if (key === alias) {
      best = { key, target };
    }
  }

  if (!best) return null;

  const targetBase = best.target.replace(/\*$/, "");
  const remainder = best.key.endsWith("/*")
    ? alias.slice(best.key.length - 1) // drop the wildcard, keep the slash
    : "";
  const resolved = path.resolve(tsconfig.base, `${targetBase}${remainder}`);

  if (!isInside(root, resolved)) return null;
  return { absolute: resolved, prefix: alias };
}

/** Best-effort alias from the tsconfig: prefer `@/*`, otherwise the first wildcard. */
export function detectAlias(tsconfig: TsconfigPaths, root: string): AliasInfo | null {
  const preferred = tsconfig.paths["@/*"]?.[0];
  if (preferred) {
    const resolved = resolveAlias("@/__aback_probe__", tsconfig, root);
    if (resolved) {
      return {
        prefix: "@/",
        base: path.dirname(resolved.absolute),
        paths: tsconfig.paths,
      };
    }
  }

  for (const key of Object.keys(tsconfig.paths)) {
    if (!key.endsWith("/*")) continue;
    const prefix = key.slice(0, -1);
    const resolved = resolveAlias(`${prefix}__aback_probe__`, tsconfig, root);
    if (resolved) {
      return {
        prefix,
        base: path.dirname(resolved.absolute),
        paths: tsconfig.paths,
      };
    }
  }

  return null;
}

const CSS_CANDIDATES = [
  "app/globals.css",
  "src/app/globals.css",
  "styles/globals.css",
  "src/styles/globals.css",
  "src/index.css",
  "src/styles/index.css",
  "app/globals.scss",
];

export async function detectCssFile(root: string): Promise<string | null> {
  for (const candidate of CSS_CANDIDATES) {
    if (await exists(path.join(root, candidate))) return candidate;
  }
  return null;
}

/** The project configuration file `aback-ui init` writes. */
export const CONFIG_FILE = "aback-ui.json";

export async function loadConfig(root: string): Promise<AbackConfig | null> {
  const file = path.join(root, CONFIG_FILE);
  if (!(await exists(file))) return null;
  try {
    return JSON.parse(await readFile(file, "utf8")) as AbackConfig;
  } catch (error) {
    throw new ConfigError(`${CONFIG_FILE} is not valid JSON: ${(error as Error).message}`);
  }
}

/**
 * The project around `cwd` and its aback-ui.json, for commands that also work
 * outside a project.
 */
export async function findProjectConfig(
  cwd: string,
): Promise<{ projectRoot?: string; config?: AbackConfig | null }> {
  const projectRoot = await findProjectRoot(cwd);
  return projectRoot ? { projectRoot, config: await loadConfig(projectRoot) } : {};
}

export async function writeConfig(root: string, config: AbackConfig): Promise<void> {
  await writeFile(path.join(root, CONFIG_FILE), `${JSON.stringify(config, null, 2)}\n`, "utf8");
}

export interface ConfigInput {
  aliasPrefix: string;
  css: string;
  rsc: boolean;
  tsx: boolean;
  framework: ReturnType<typeof detectFramework>;
}

export function createConfig({ aliasPrefix, css, rsc, tsx, framework }: ConfigInput): AbackConfig {
  return {
    $schema: "https://abackui.com/schema/aback-ui.json",
    style: "aback",
    rsc,
    tsx,
    tailwind: {
      css,
    },
    aliases: {
      components: `${aliasPrefix}components`,
      utils: `${aliasPrefix}lib/utils`,
      ui: `${aliasPrefix}components/ui`,
      lib: `${aliasPrefix}lib`,
      hooks: `${aliasPrefix}hooks`,
    },
    registries: {
      "@aback": "https://abackui.com/r/{name}.json",
    },
    framework,
  };
}

/**
 * Resolve an aliased module the way a bundler would: the alias points at a
 * module name, not a file, so `@/lib/utils` must find `utils.ts` as well as
 * `utils/index.ts`.
 */
export async function resolveModuleFile(
  base: string,
  extensions = [".ts", ".tsx", ".js", ".jsx"],
): Promise<string | null> {
  return firstFile([
    ...(path.extname(base) ? [base] : []),
    ...extensions.map((extension) => `${base}${extension}`),
    ...extensions.map((extension) => path.join(base, `index${extension}`)),
  ]);
}

export interface UnresolvedAlias {
  key: string;
  configured: string;
  used: string;
}

export interface InstallLayout {
  /** Where files are written. */
  dirs: InstallDirs;
  /** What their imports say. Always names the same place as `dirs`. */
  aliases: ImportAliases;
  /** Aliases in aback-ui.json that no path mapping covers, so a default is used. */
  unresolved: UnresolvedAlias[];
}

/**
 * Where items go in this project and how they import each other. The two are
 * worked out together, so an installed file is always at the path another
 * installed file imports.
 */
export async function resolveInstallLayout(
  root: string,
  config: AbackConfig,
): Promise<InstallLayout> {
  const tsconfig = await readTsconfig(root);
  const alias = detectAlias(tsconfig, root);
  const base = alias?.base ?? path.join(root, await detectSrcDir(root));
  const prefix = alias?.prefix ?? "@/";
  // With no mapping to read, `@/` and `~/` mean the source directory, which is
  // how the framework guides set them up in the bundler.
  const mapping: TsconfigPaths = alias
    ? tsconfig
    : { base, paths: { "@/*": ["./*"], "~/*": ["./*"] } };
  const unresolved: UnresolvedAlias[] = [];

  function place(key: string, specifier: string, directory: string) {
    const configured = config.aliases?.[key]?.replace(/\/+$/, "");
    if (!configured) return { specifier, directory };
    const resolved = resolveAlias(configured, mapping, root);
    if (resolved) return { specifier: configured, directory: resolved.absolute };
    unresolved.push({ key, configured, used: specifier });
    return { specifier, directory };
  }

  const under = (name: string) => [`${prefix}${name}`, path.join(base, name)] as const;
  const components = place("components", ...under("components"));
  const ui = place("ui", ...under("components/ui"));
  const lib = place("lib", ...under("lib"));
  const hooks = place("hooks", ...under("hooks"));
  const utils = place("utils", `${lib.specifier}/utils`, path.join(lib.directory, "utils"));

  return {
    dirs: {
      components: components.directory,
      ui: ui.directory,
      blocks: path.join(components.directory, "blocks"),
      lib: lib.directory,
      utils:
        (await resolveModuleFile(utils.directory, [".ts", ".tsx"])) ??
        (/\.tsx?$/.test(utils.directory) ? utils.directory : `${utils.directory}.ts`),
      hooks: hooks.directory,
      styles: path.join(root, "styles"),
    },
    aliases: {
      components: components.specifier,
      ui: ui.specifier,
      lib: lib.specifier,
      utils: utils.specifier,
      hooks: hooks.specifier,
    },
    unresolved,
  };
}

export async function ensureDirectory(directory: string): Promise<void> {
  await mkdir(directory, { recursive: true });
}
