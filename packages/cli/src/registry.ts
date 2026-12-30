import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { isPackageSpec } from "./packages.js";
import { didYouMean, suggestItems } from "./suggest.js";
import type { AbackConfig, RegistryFetch, RegistryIndex, RegistryItem } from "./types.js";

/**
 * The canonical address of the Aback UI registry. Item files reference each
 * other by URLs under it, and a project's aback-ui.json names it as "@aback".
 */
export const DEFAULT_REGISTRY = "https://abackui.com/r";

/**
 * The registry copy shipped inside this package, at `<package>/registry`.
 * Installing from it needs no network and always matches the CLI version.
 * Returns null when running from source before `bun run build`.
 */
export function bundledRegistry(): string | null {
  const directory = fileURLToPath(new URL("../registry", import.meta.url));
  return existsSync(path.join(directory, "index.json")) ? directory : null;
}

/** The bundled registry when present, otherwise the hosted one. */
export function defaultRegistry(): string {
  return bundledRegistry() ?? DEFAULT_REGISTRY;
}

const REGISTRY_TEMPLATE = /\/?\{name\}\.json$/;

/**
 * The registry a project installs from. The standard "@aback" entry means
 * the registry bundled with this CLI; any other template is a mirror or a
 * self-hosted copy and is used as written.
 */
export function registryBaseFromConfig(config: Pick<AbackConfig, "registries">): string {
  const template = config.registries?.["@aback"];
  if (!template) return defaultRegistry();
  const base = template.replace(REGISTRY_TEMPLATE, "");
  return base === DEFAULT_REGISTRY ? defaultRegistry() : base;
}

const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class RegistryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryError";
  }
}

/** The name cannot be a registry item, whatever the registry holds. */
class InvalidNameError extends RegistryError {
  constructor(readonly itemName: string) {
    super(
      `Invalid item name "${itemName}". Use a lowercase kebab-case name, a URL, or @scope/name.`,
    );
  }
}

/** The registry answered, and it has no such file. */
class NotFoundError extends RegistryError {
  constructor(target: string) {
    super(`Registry item not found: ${target}`);
  }
}

export interface RegistryClientOptions {
  /** Registry base URL or a local directory containing `{name}.json` files. */
  registry?: string;
  /** Working directory used for local file specifiers. */
  cwd?: string;
  /** Named registry templates from aback-ui.json. */
  registries?: Record<string, string>;
  fetchImpl?: RegistryFetch;
}

function isUrl(value: string): boolean {
  return /^https?:\/\//i.test(value);
}

function isLocalBase(base: string): boolean {
  return !isUrl(base);
}

export interface ProjectRegistryOptions {
  /** The `--registry` option. */
  registry?: string;
  /** Where a local file named on the command line is looked up. */
  cwd?: string;
  projectRoot?: string;
  config?: AbackConfig | null;
  fetchImpl?: RegistryFetch;
}

/**
 * The registry client every command uses: `--registry` first, then
 * ABACK_UI_REGISTRY, then the project's aback-ui.json, then the bundled copy.
 */
export function createRegistryClient(options: ProjectRegistryOptions): RegistryClient {
  const { config, projectRoot } = options;
  let configured = config ? registryBaseFromConfig(config) : defaultRegistry();
  if (projectRoot && isLocalBase(configured)) configured = path.resolve(projectRoot, configured);

  return new RegistryClient({
    registry: options.registry || process.env.ABACK_UI_REGISTRY || configured,
    cwd: options.cwd,
    registries: config?.registries,
    fetchImpl: options.fetchImpl,
  });
}

export class RegistryClient {
  private readonly base: string;
  private readonly cwd: string;
  private readonly registries: Record<string, string>;
  private readonly fetchImpl: RegistryFetch;
  private readonly items = new Map<string, RegistryItem>();
  private indexCache: RegistryIndex | null = null;

  constructor(options: RegistryClientOptions = {}) {
    this.base = (options.registry ?? DEFAULT_REGISTRY).replace(/\/$/, "");
    this.cwd = options.cwd ?? process.cwd();
    this.registries = options.registries ?? {};
    this.fetchImpl =
      options.fetchImpl ?? ((url) => fetch(url, { signal: AbortSignal.timeout(20_000) }));
  }

  async index(): Promise<RegistryIndex> {
    if (this.indexCache) return this.indexCache;
    const target = isUrl(this.base)
      ? `${this.base}/index.json`
      : path.join(this.base, "index.json");
    const raw = await this.readJson(target);
    if (!raw || typeof raw !== "object" || !Array.isArray((raw as RegistryIndex).items)) {
      throw new RegistryError(`Registry index at ${target} is missing an items array.`);
    }
    this.indexCache = raw as RegistryIndex;
    return this.indexCache;
  }

  async item(specifier: string): Promise<RegistryItem> {
    let resolved: { target: string; label: string };
    try {
      resolved = this.resolveSpecifier(specifier);
    } catch (error) {
      throw error instanceof InvalidNameError
        ? await this.unknownItem(error.itemName, error)
        : error;
    }
    const { target, label } = resolved;
    const cached = this.items.get(label);
    if (cached) return cached;

    let raw: unknown;
    try {
      raw = await this.readJson(target);
    } catch (error) {
      if (error instanceof NotFoundError && NAME_PATTERN.test(label)) {
        throw await this.unknownItem(label);
      }
      throw error;
    }
    const item = validateItem(raw, label);
    this.items.set(item.name, item);
    this.items.set(label, item);
    return item;
  }

  /** Resolve a set of items and their dependencies, dependencies first. */
  async collect(specifiers: string[]): Promise<RegistryItem[]> {
    const ordered: RegistryItem[] = [];
    const done = new Set<string>();
    const visiting = new Set<string>();

    const visit = async (specifier: string): Promise<void> => {
      const item = await this.item(specifier);
      if (done.has(item.name)) return;
      if (visiting.has(item.name)) {
        throw new RegistryError(`Circular registry dependency detected at "${item.name}".`);
      }
      visiting.add(item.name);
      for (const dependency of item.registryDependencies ?? []) {
        await visit(dependency);
      }
      visiting.delete(item.name);
      done.add(item.name);
      ordered.push(item);
    };

    for (const specifier of specifiers) {
      await visit(specifier);
    }
    return ordered;
  }

  /**
   * The error for a name this registry does not have, with the items it was
   * probably meant to be. With none to offer, `fallback` says it better.
   */
  private async unknownItem(name: string, fallback?: RegistryError): Promise<RegistryError> {
    let suggestions: string[] = [];
    try {
      const { items } = await this.index();
      suggestions = suggestItems(name, items.filter((item) => item.name !== name));
    } catch {
      // A registry without an index can still say that the name is unknown.
    }
    if (fallback && suggestions.length === 0) return fallback;
    return new RegistryError(
      `No item named "${name}".${didYouMean(suggestions)} Run aback-ui list to see everything.`,
    );
  }

  private resolveSpecifier(specifier: string): { target: string; label: string } {
    const trimmed = specifier.trim();
    if (!trimmed) throw new RegistryError("Empty registry item name.");

    if (isUrl(trimmed)) {
      // Registry items carry absolute dependency URLs generated for the
      // production registry. When a mirror, a staging host, or a local build
      // is configured, resolve those same items against the active registry
      // instead of reaching back out to abackui.com.
      return { target: this.localiseDependency(trimmed), label: trimmed };
    }

    if (trimmed.startsWith("@")) {
      const separator = trimmed.indexOf("/");
      if (separator === -1) {
        throw new RegistryError(`Registry alias "${trimmed}" must look like @aback/button.`);
      }
      const scope = trimmed.slice(0, separator);
      const name = trimmed.slice(separator + 1);
      const template = this.registries[scope];
      // Whatever registry is active is "@aback": the bundled copy, the mirror
      // in aback-ui.json, or the one --registry names.
      if (scope === "@aback" && (!template || REGISTRY_TEMPLATE.test(template))) {
        return this.resolveName(name);
      }
      if (!template) {
        throw new RegistryError(
          `Unknown registry alias "${scope}". Add it to aback-ui.json under "registries".`,
        );
      }
      const expanded = template.replace("{name}", name);
      return this.resolveSpecifier(expanded);
    }

    if (trimmed.endsWith(".json")) {
      const file = path.resolve(this.cwd, trimmed);
      if (existsSync(file)) return { target: file, label: trimmed };
    }

    return this.resolveName(trimmed.replace(/\.json$/, ""));
  }

  private resolveName(name: string): { target: string; label: string } {
    if (!NAME_PATTERN.test(name)) throw new InvalidNameError(name);

    if (isLocalBase(this.base)) {
      return { target: path.join(this.base, `${name}.json`), label: name };
    }
    return { target: `${this.base}/${name}.json`, label: name };
  }

  /**
   * Map an abackui.com item URL onto the active registry base. Returns the
   * input unchanged when the URL belongs to another registry or the default
   * production registry is already in use.
   */
  private localiseDependency(url: string): string {
    if (this.base === DEFAULT_REGISTRY) return url;
    // The bundled copy and any mirror serve the same file names.

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return url;
    }

    const production = new URL(DEFAULT_REGISTRY);
    if (parsed.origin !== production.origin || !parsed.pathname.startsWith("/r/")) {
      return url;
    }

    const file = parsed.pathname.slice("/r/".length);
    if (!file.endsWith(".json")) return url;
    const name = file.slice(0, -5);
    if (!NAME_PATTERN.test(name)) return url;

    return isLocalBase(this.base) ? path.join(this.base, file) : `${this.base}/${file}`;
  }

  private async readJson(target: string): Promise<unknown> {
    if (isUrl(target)) {
      let response: Awaited<ReturnType<RegistryFetch>>;
      try {
        response = await this.fetchImpl(target);
      } catch (error) {
        throw new RegistryError(`Could not reach ${target}: ${(error as Error).message}`);
      }
      if (!response.ok) {
        if (response.status === 404) throw new NotFoundError(target);
        throw new RegistryError(`Registry request failed (${response.status}): ${target}`);
      }
      try {
        return await response.json();
      } catch {
        throw new RegistryError(`Registry response at ${target} is not valid JSON.`);
      }
    }

    if (!existsSync(target)) {
      throw new NotFoundError(target);
    }
    try {
      return JSON.parse(await readFile(target, "utf8"));
    } catch (error) {
      throw new RegistryError(`Could not parse ${target}: ${(error as Error).message}`);
    }
  }
}

export function validateItem(raw: unknown, source: string): RegistryItem {
  if (!raw || typeof raw !== "object") {
    throw new RegistryError(`Registry item at ${source} is not an object.`);
  }
  const item = raw as Partial<RegistryItem>;

  if (!item.name || !NAME_PATTERN.test(item.name)) {
    throw new RegistryError(`Registry item at ${source} has an invalid name.`);
  }
  if (!Array.isArray(item.files) || item.files.length === 0) {
    throw new RegistryError(`Registry item "${item.name}" has no files.`);
  }
  for (const file of item.files) {
    if (!file || typeof file.content !== "string" || typeof file.target !== "string") {
      throw new RegistryError(
        `Registry item "${item.name}" has a file without string content and target.`,
      );
    }
  }
  for (const dependencies of [item.dependencies ?? [], item.devDependencies ?? []]) {
    if (!Array.isArray(dependencies) || !dependencies.every(isPackageSpec)) {
      throw new RegistryError(
        `Registry item "${item.name}" has an invalid npm dependency in ${JSON.stringify(dependencies)}.`,
      );
    }
  }
  return item as RegistryItem;
}
