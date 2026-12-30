import type { ImportAliases, RegistryFile } from "./types.js";

/** `from "@/…"`, `import "@/…"`, `import("@/…")`, and `require("@/…")`. */
const ALIASED_IMPORT =
  /(\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\s*\(\s*)(["'])@\/([^"'\r\n]+)\2/g;

function projectSpecifier(path: string, aliases: ImportAliases): string | null {
  if (path === "lib/utils") return aliases.utils;
  const places: Array<[prefix: string, alias: string]> = [
    ["components/ui/", aliases.ui],
    ["components/", aliases.components],
    ["lib/", aliases.lib],
    ["hooks/", aliases.hooks],
  ];
  for (const [prefix, alias] of places) {
    if (path.startsWith(prefix)) return `${alias}/${path.slice(prefix.length)}`;
  }
  return null;
}

/**
 * Registry source imports its siblings from `@/components/ui`, `@/lib`, and so
 * on. Point those imports at the project's own aliases.
 */
export function rewriteImports(content: string, aliases: ImportAliases): string {
  return content.replace(
    ALIASED_IMPORT,
    (match, keyword: string, quote: string, path: string) => {
      const specifier = projectSpecifier(path, aliases);
      return specifier === null ? match : `${keyword}${quote}${specifier}${quote}`;
    },
  );
}

/** A registry file's content as this project should have it on disk. */
export function projectContent(file: RegistryFile, aliases: ImportAliases): string {
  return /\.[cm]?[jt]sx?$/.test(file.target ?? file.path)
    ? rewriteImports(file.content, aliases)
    : file.content;
}

/** Compare files by line, so a checkout with CRLF endings is not a change. */
export function normalizeNewlines(content: string): string {
  return content.replace(/\r\n/g, "\n");
}
