"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { IconSearch, IconX } from "@tabler/icons-react";

import { categoryAnchor } from "@/data/category-accents";
import { searchEntries } from "@/lib/search-rank";

import {
  Button,
  EmptyState,
  FilterChip,
  FilterChips,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@aback-ui/ui";

export interface CatalogItem {
  name: string;
  title: string;
  description: string;
  category: string;
  keywords: string[];
  /** The component as static HTML, from scripts/build-thumbnails.tsx. */
  thumbnail: string;
}

/**
 * The searchable component catalogue. Every card is a real link, so the
 * list works as plain navigation before the filter hydrates.
 */
export function ComponentCatalog({
  items,
  categories,
}: {
  items: CatalogItem[];
  categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const deferredQuery = useDeferredValue(query.trim());

  // The same ranking as the site search, so "modal" finds Dialog here too.
  const found = useMemo(() => {
    if (!deferredQuery) return null;
    const entries = items.map((item) => ({
      title: item.title,
      description: item.description,
      href: item.name,
      group: item.category,
      keywords: item.keywords,
    }));
    return new Set(searchEntries(deferredQuery, entries).map((entry) => entry.href));
  }, [items, deferredQuery]);

  const matching = found ? items.filter((item) => found.has(item.name)) : items;
  const groups = categories
    .filter((name) => !category || name === category)
    .map((name) => ({ name, items: matching.filter((item) => item.category === name) }))
    .filter((group) => group.items.length > 0);
  const count = groups.reduce((total, group) => total + group.items.length, 0);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <label htmlFor="catalog-search" className="sr-only">
          Filter components
        </label>
        <InputGroup className="max-w-md">
          <InputGroupAddon variant="inline">
            <IconSearch aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            id="catalog-search"
            type="search"
            placeholder="Filter by name or purpose, such as modal"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-describedby="catalog-count"
            className="[&::-webkit-search-cancel-button]:appearance-none"
          />
          {query ? (
            <InputGroupAddon align="end" variant="inline">
              <Button variant="ghost" size="icon-xs" aria-label="Clear filter" onClick={() => setQuery("")}>
                <IconX aria-hidden="true" />
              </Button>
            </InputGroupAddon>
          ) : null}
        </InputGroup>
        <FilterChips type="single" label="Category" value={category} onValueChange={setCategory} scroll>
          {categories.map((name) => (
            <FilterChip key={name} value={name} count={matching.filter((item) => item.category === name).length}>
              {name}
            </FilterChip>
          ))}
        </FilterChips>
        <p id="catalog-count" role="status" className="text-xs text-muted-foreground">
          {count === items.length ? `${count} components` : `${count} of ${items.length} components`}
        </p>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={<IconSearch aria-hidden="true" />}
          title="No components match"
          description="Try a shorter word, or clear the filter to see everything."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("");
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-14">
          {groups.map((group) => (
            <section key={group.name} aria-labelledby={categoryAnchor(group.name)}>
              <h2
                id={categoryAnchor(group.name)}
                className="mb-4 scroll-mt-24 text-xl font-semibold tracking-tight text-foreground"
              >
                {group.name}
              </h2>

              <ul className="grid-joined grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
                {group.items.map((item) => (
                  <li
                    key={item.name}
                    className="group flex flex-col border border-border bg-card transition-colors duration-200 hover:border-primary-300 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-focus-ring dark:hover:border-primary-700"
                  >
                    {/* The picture is inert markup beside the link, never inside
                        it: some components are links, and links cannot nest. */}
                    <div
                      aria-hidden="true"
                      inert
                      className="pointer-events-none flex h-36 items-center justify-center overflow-hidden border-b sm:h-44 border-border bg-background p-4 select-none"
                      dangerouslySetInnerHTML={{ __html: item.thumbnail }}
                    />
                    <div className="flex flex-1 flex-col gap-1 p-4">
                      <h3 className="text-sm font-semibold text-foreground group-hover:text-link">
                        <Link
                          href={`/docs/components/${item.name}`}
                          className="outline-none after:absolute after:inset-0"
                        >
                          {item.title}
                        </Link>
                      </h3>
                      <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
