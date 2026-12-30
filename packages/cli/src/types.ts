export interface RegistryFile {
  path: string;
  content: string;
  type?: string;
  target?: string;
}

export interface RegistryItemMeta {
  status?: string;
  usedIn?: string[];
  [key: string]: unknown;
}

export interface RegistryItem {
  name: string;
  type: string;
  title?: string;
  description?: string;
  dependencies?: string[];
  devDependencies?: string[];
  registryDependencies?: string[];
  categories?: string[];
  /** Other names people use for the item, such as "modal" for dialog. */
  keywords?: string[];
  docs?: string;
  meta?: RegistryItemMeta;
  files: RegistryFile[];
}

export interface RegistryIndexItem {
  name: string;
  type: string;
  title: string;
  description: string;
  categories?: string[];
  keywords?: string[];
  docs?: string;
  dependencies?: string[];
  registryDependencies?: string[];
  meta?: RegistryItemMeta;
}

export interface RegistryIndex {
  name?: string;
  homepage?: string;
  items: RegistryIndexItem[];
}

export type PackageManager = "bun" | "pnpm" | "yarn" | "npm";

export interface AbackConfig {
  $schema?: string;
  style?: string;
  rsc?: boolean;
  tsx?: boolean;
  tailwind?: {
    config?: string;
    css?: string;
    baseColor?: string;
    cssVariables?: boolean;
    [key: string]: unknown;
  };
  aliases?: {
    components?: string;
    utils?: string;
    ui?: string;
    lib?: string;
    hooks?: string;
    [key: string]: string | undefined;
  };
  registries?: Record<string, string>;
  [key: string]: unknown;
}

export interface InstallDirs {
  components: string;
  ui: string;
  blocks: string;
  lib: string;
  /** The file, not a directory, that `aliases.utils` names. */
  utils: string;
  hooks: string;
  styles: string;
}

/** What an installed file writes in its imports, without a trailing slash. */
export interface ImportAliases {
  components: string;
  ui: string;
  lib: string;
  utils: string;
  hooks: string;
}

export type OverwriteMode = "prompt" | "always" | "never";

export interface FileWriteResult {
  item: string;
  target: string;
  absolutePath: string;
  /** "undecided" only happens on a dry run: a real one would ask. */
  status: "written" | "unchanged" | "skipped" | "undecided";
  /** True when the file was on disk before, with other content. */
  existed: boolean;
}

export interface RegistryFetch {
  (url: string): Promise<{
    ok: boolean;
    status: number;
    json(): Promise<unknown>;
    text(): Promise<string>;
  }>;
}
