const STORAGE_KEY = "aback-ui:recent-pages";
const LIMIT = 8;

/** The pages worth going back to: a component, a block, a guide, a tool, or a post. */
const REMEMBERED = /^\/(?:docs\/(?:components|blocks|installation)\/|docs\/(?!components$|blocks$)[a-z-]+$|tools\/|blog\/|themes$|colors$)/;

/**
 * The pages this browser opened last, newest first. They stay in this
 * browser's storage and are never sent anywhere.
 */
export function readRecentPages(): string[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(stored)) return [];
    return stored.filter((href): href is string => typeof href === "string" && REMEMBERED.test(href)).slice(0, LIMIT);
  } catch {
    // Blocked storage or a damaged value: there is simply no history.
    return [];
  }
}

export function rememberPage(pathname: string) {
  if (!REMEMBERED.test(pathname)) return;
  try {
    const next = [pathname, ...readRecentPages().filter((href) => href !== pathname)].slice(0, LIMIT);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Not remembered. Search works the same without it.
  }
}

/** `/docs/components/date-picker` reads as "Date Picker". */
export function pageNameFromPath(href: string) {
  return (href.split("/").pop() ?? "")
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** What a page is, in one word, from where it lives. */
export function pageKind(href: string) {
  if (href.startsWith("/docs/components/")) return "Component";
  if (href.startsWith("/docs/blocks/")) return "Block";
  if (href.startsWith("/docs/")) return "Docs";
  if (href.startsWith("/blog/")) return "Blog";
  return "Tool";
}
