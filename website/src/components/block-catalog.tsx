"use client";

import { useState } from "react";
import Link from "next/link";

import { FilterChip, FilterChips } from "@aback-ui/ui";

import { BlockThumbnail } from "@/components/block-thumbnail";

export interface BlockCatalogItem {
  name: string;
  title: string;
  description: string;
  category: string;
  /** The block's own height at 1280 pixels wide, so its picture has no empty space. */
  height: number;
  /** How many components it installs. */
  components: number;
}

/** The block catalogue, two columns that pack closely because every block has its own height. */
export function BlockCatalog({ items, categories }: { items: BlockCatalogItem[]; categories: string[] }) {
  const [category, setCategory] = useState("");
  const shown = category ? items.filter((item) => item.category === category) : items;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <FilterChips type="single" label="Category" value={category} onValueChange={setCategory} scroll>
          {categories.map((name) => (
            <FilterChip key={name} value={name} count={items.filter((item) => item.category === name).length}>
              {name}
            </FilterChip>
          ))}
        </FilterChips>
        <p role="status" className="text-xs text-muted-foreground">
          {category ? `${shown.length} of ${items.length} blocks` : `${items.length} blocks`}
        </p>
      </div>

      <ul className="gap-6 sm:columns-2">
        {shown.map((block) => (
          <li
            key={block.name}
            className="group relative mb-6 break-inside-avoid border border-border bg-card transition-colors duration-200 hover:border-primary-300 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-focus-ring has-[a:focus-visible]:ring-offset-2 has-[a:focus-visible]:ring-offset-background dark:hover:border-primary-700"
          >
            <BlockThumbnail slug={block.name} title={block.title} height={block.height} />
            <div className="flex flex-col gap-1 border-t border-border p-4">
              <p className="flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
                {block.category}
                <span className="shrink-0">
                  {block.components
                    ? `Uses ${block.components} ${block.components === 1 ? "component" : "components"}`
                    : "Needs no components"}
                </span>
              </p>
              <h2 className="text-base font-semibold text-foreground group-hover:text-link">
                <Link href={`/docs/blocks/${block.name}`} className="outline-none after:absolute after:inset-0">
                  {block.title}
                </Link>
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">{block.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
