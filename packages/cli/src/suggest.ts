import type { RegistryIndexItem } from "./types.js";

/**
 * True when one edit turns `a` into `b`: a letter added, dropped, or changed,
 * or two neighbours swapped ("buton", "buttno").
 */
export function isOneTypo(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;

  let start = 0;
  while (start < a.length && a[start] === b[start]) start += 1;
  let end = 0;
  while (
    end < Math.min(a.length, b.length) - start &&
    a[a.length - 1 - end] === b[b.length - 1 - end]
  ) {
    end += 1;
  }

  const left = a.slice(start, a.length - end);
  const right = b.slice(start, b.length - end);
  if (left.length <= 1 && right.length <= 1) return true;
  return left.length === 2 && right.length === 2 && left[0] === right[1] && left[1] === right[0];
}

/** "DropdownMenu", "dropdown_menu", and "dropdown menu" all mean dropdown-menu. */
export function toKebab(value: string): string {
  return value
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/[\s_]+/g, "-")
    .toLowerCase();
}

/** The entries of `known` that `input` was probably meant to be, best first. */
export function closest(input: string, known: Iterable<string>): string[] {
  const typed = toKebab(input);
  const names = [...known];
  const same = names.filter((name) => name === typed);
  const typos = typed.length < 3 ? [] : names.filter((name) => isOneTypo(typed, name));
  const prefixed = typed.length < 2 ? [] : names.filter((name) => name.startsWith(typed));
  return [...new Set([...same, ...typos, ...prefixed])];
}

/**
 * Registry items that match a name nobody shipped: first the ones that list it
 * as another name ("modal" is dialog), then near misses on the name itself.
 */
export function suggestItems(input: string, items: RegistryIndexItem[], limit = 3): string[] {
  const typed = toKebab(input);
  const byKeyword = items
    .filter((item) => (item.keywords ?? []).some((keyword) => toKebab(keyword) === typed))
    .map((item) => item.name);
  const byName = closest(input, items.map((item) => item.name));
  return [...new Set([...byKeyword, ...byName])].slice(0, limit);
}

/** " Did you mean a, b, or c?", or nothing when there is no suggestion. */
export function didYouMean(suggestions: string[]): string {
  if (suggestions.length === 0) return "";
  const last = suggestions.at(-1);
  if (suggestions.length === 1) return ` Did you mean ${last}?`;
  const rest = suggestions.slice(0, -1).join(", ");
  return ` Did you mean ${rest}${suggestions.length > 2 ? "," : ""} or ${last}?`;
}
