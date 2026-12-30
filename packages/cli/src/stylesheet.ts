import { readFile } from "node:fs/promises";
import path from "node:path";

interface CssBlock {
  prelude: string;
  body: string;
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?(?:\*\/|$)/g, "");
}

/** The top-level blocks of comment-free CSS, with nested blocks left in the body. */
function topLevelBlocks(css: string): CssBlock[] {
  const blocks: CssBlock[] = [];
  let depth = 0;
  let start = 0;
  let prelude = "";
  for (let index = 0; index < css.length; index += 1) {
    const char = css[index];
    if (char === '"' || char === "'") {
      const end = css.indexOf(char, index + 1);
      if (end === -1) break;
      index = end;
    } else if (char === "{") {
      if (depth === 0) {
        prelude = css.slice(start, index).trim();
        start = index + 1;
      }
      depth += 1;
    } else if (char === "}" && depth > 0) {
      depth -= 1;
      if (depth === 0) {
        blocks.push({ prelude, body: css.slice(start, index) });
        start = index + 1;
      }
    } else if (char === ";" && depth === 0) {
      start = index + 1;
    }
  }
  return blocks;
}

function imports(css: string): string[] {
  return [...css.matchAll(/@import\s+(?:url\(\s*)?["']([^"']+)["']/g)].map((match) => match[1]!);
}

/** The Aback stylesheet: the file `init` writes, or the tokens package. */
function isThemeSpecifier(specifier: string): boolean {
  return /(?:^|\/)aback\.css$/.test(specifier) || specifier.startsWith("@aback-ui/tokens/");
}

/**
 * Where a stylesheet gets the Aback theme from: the specifier it imports, or
 * "inline" when the theme is pasted into it. Follows relative imports, so a
 * stylesheet that loads the theme through another file counts. Null when the
 * theme never loads. A `@theme inline` block on its own proves nothing: every
 * Tailwind v4 starter has one.
 */
export async function findTheme(
  file: string,
  seen = new Set<string>(),
): Promise<{ specifier: string; from: string } | "inline" | null> {
  if (seen.has(file)) return null;
  seen.add(file);
  const css = stripComments(await readFile(file, "utf8").catch(() => ""));

  const specifiers = imports(css);
  const theme = specifiers.find(isThemeSpecifier);
  if (theme) return { specifier: theme, from: file };
  if (/--color-brand-wash\s*:/.test(css) && /--brand-wash\s*:/.test(css)) return "inline";

  for (const specifier of specifiers) {
    if (!specifier.startsWith(".")) continue;
    const found = await findTheme(path.resolve(path.dirname(file), specifier), seen);
    if (found) return found;
  }
  return null;
}

/**
 * The parts of the create-next-app stylesheet that are still in `css`. They
 * come after the theme import, so they win over it: the page keeps the
 * starter colours and follows the operating system instead of the theme
 * toggle. Setting single variables in `:root` is how a theme is customized,
 * so that alone is never reported.
 */
export function starterStyles(css: string): string[] {
  const blocks = topLevelBlocks(stripComments(css));
  const setsPage = (body: string) => /--(?:background|foreground)\s*:/.test(body);

  const root = blocks.filter((block) => block.prelude === ":root" && setsPage(block.body));
  const themes = blocks.filter((block) => /^@theme\b/.test(block.prelude));
  const remapsPage = themes.some((block) =>
    /--color-background\s*:\s*var\(--background\)/.test(block.body),
  );
  const resetsFonts = themes.some((block) =>
    /--font-(?:sans|mono)\s*:\s*var\(--font-geist-(?:sans|mono)\)\s*(?:;|$)/.test(block.body),
  );
  const darkMedia = blocks.some(
    (block) =>
      /^@media\b.*prefers-color-scheme\s*:\s*dark/.test(block.prelude) && setsPage(block.body),
  );
  const starterColours = root.some(
    (block) =>
      /--background\s*:\s*#fff(?:fff)?\b/i.test(block.body) &&
      /--foreground\s*:\s*#171717\b/i.test(block.body),
  );

  const found: string[] = [];
  if (starterColours || (root.length > 0 && (remapsPage || darkMedia))) {
    found.push("the :root colours");
  }
  if (resetsFonts || (remapsPage && root.length > 0)) found.push("the @theme inline block");
  if (darkMedia) found.push("the prefers-color-scheme media query");
  if (
    found.length > 0 &&
    blocks.some(
      (block) => block.prelude === "body" && /font-family\s*:\s*Arial\b/.test(block.body),
    )
  ) {
    found.push("the body rule");
  }
  return found;
}
