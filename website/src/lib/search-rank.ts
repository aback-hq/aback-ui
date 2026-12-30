/** One page the site search can open. Built in data/search.ts and served as /search.json. */
export interface SearchItem {
  title: string;
  description: string;
  href: string;
  group: string;
  /** Other names for the same thing, such as "modal" for Dialog. */
  keywords?: string[];
  /** Prop names, so `loadingText` finds Button. */
  props?: string[];
}

/** Words that say nothing about which page is wanted, unless they are all there is. */
const STOPWORDS = new Set([
  "a", "an", "the", "to", "of", "for", "in", "on", "with", "and", "or", "how", "do", "i", "my", "is",
  "use", "using", "add", "react", "component", "components", "aback", "ui",
]);

/** Below this many full matches, near matches (one typo) are listed after them. */
const FEW_RESULTS = 3;

const wordsOf = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
/** Letters and digits only, so "datepicker" finds "Date Picker". */
const squash = (text: string) => wordsOf(text).join("");

/** One letter added, dropped, changed, or swapped with its neighbour. */
export function isOneTypoAway(a: string, b: string) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  if (a.length > b.length) return a.slice(i + 1) === b.slice(i);
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}

interface Prepared {
  item: SearchItem;
  position: number;
  title: string;
  titleSquashed: string;
  titleWords: string[];
  keywords: string[];
  keywordWords: string[];
  props: string[];
  descriptionWords: string[];
  groupWords: string[];
}

const cache = new WeakMap<readonly SearchItem[], Prepared[]>();

/** Splits every entry into words once, not on every key press. */
function prepare(items: readonly SearchItem[]) {
  let prepared = cache.get(items);
  if (!prepared) {
    prepared = items.map((item, position) => ({
      item,
      position,
      title: item.title.toLowerCase(),
      titleSquashed: squash(item.title),
      titleWords: wordsOf(item.title),
      keywords: (item.keywords ?? []).map(squash),
      keywordWords: (item.keywords ?? []).flatMap(wordsOf),
      props: (item.props ?? []).map((prop) => prop.toLowerCase()),
      descriptionWords: wordsOf(item.description),
      groupWords: wordsOf(item.group),
    }));
    cache.set(items, prepared);
  }
  return prepared;
}

/** Points for one typed word. A negative number marks a match that needed a typo. */
function wordScore(term: string, entry: Prepared) {
  const starts = (word: string) => word.startsWith(term);
  if (entry.titleWords.includes(term)) return 100;
  if (entry.titleWords.some(starts)) return 80;
  if (entry.keywordWords.includes(term)) return 70;
  if (entry.keywordWords.some(starts)) return 55;
  if (entry.props.includes(term)) return 50;
  // "buttons" finds Button.
  if (term.length > 3 && entry.titleWords.includes(term.replace(/e?s$/, ""))) return 75;
  if (term.length > 2 && entry.titleSquashed.includes(term)) return 45;
  if (term.length > 3 && entry.props.some(starts)) return 35;
  // Descriptions match from the start of a word, so "ring" does not find "string".
  if (entry.descriptionWords.includes(term)) return 25;
  if (term.length > 2 && entry.descriptionWords.some(starts)) return 15;
  if (entry.groupWords.some(starts)) return 12;
  if (term.length > 3) {
    // The whole name one slip away beats one word of a longer name.
    if (isOneTypoAway(term, entry.titleSquashed)) return -12;
    if (entry.titleWords.some((word) => isOneTypoAway(term, word))) return -8;
    if (entry.keywordWords.some((word) => word.length > 3 && isOneTypoAway(term, word))) return -6;
  }
  return 0;
}

/**
 * The entries that answer a query, best first.
 *
 * Every word must match somewhere: the title counts most, then other names
 * for the thing, then prop names, then the description. Matches that needed a
 * typo corrected are listed only when there are few exact ones, and after
 * them, so a slip still lands on the right page without adding noise.
 */
export function searchEntries(query: string, items: readonly SearchItem[]): SearchItem[] {
  const all = wordsOf(query);
  if (all.length === 0) return [];
  const meaningful = all.filter((word) => !STOPWORDS.has(word));
  const terms = meaningful.length ? meaningful : all;
  const phrase = terms.join(" ");
  const squashed = terms.join("");

  const full: { entry: Prepared; score: number }[] = [];
  const near: { entry: Prepared; score: number }[] = [];

  for (const entry of prepare(items)) {
    let score = 0;
    let typo = false;
    let missing = false;

    if (entry.titleSquashed === squashed) score += 300;
    // Keywords are listed most common first, so "modal" is Dialog before Alert Dialog.
    else if (entry.keywords.includes(squashed)) score += 160 - Math.min(entry.keywords.indexOf(squashed), 5) * 4;
    else if (entry.title.startsWith(phrase)) score += 60;
    const wholePhrase = score >= 160;

    for (const term of terms) {
      const points = wordScore(term, entry);
      if (points === 0) {
        // "date picker" and "datepicker" are the same name.
        if (wholePhrase) continue;
        missing = true;
        break;
      }
      if (points < 0) typo = true;
      score += Math.abs(points);
    }
    if (missing) continue;
    (typo ? near : full).push({ entry, score });
  }

  const byScore = (a: { entry: Prepared; score: number }, b: { entry: Prepared; score: number }) =>
    b.score - a.score || a.entry.position - b.entry.position;
  full.sort(byScore);
  near.sort(byScore);
  return [...full, ...(full.length < FEW_RESULTS ? near : [])].map(({ entry }) => entry.item);
}
