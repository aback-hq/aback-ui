import type { Metadata } from "next";
import Link from "next/link";

import { Badge } from "@aback-ui/ui";

import { BlockCatalog } from "@/components/block-catalog";
import { DocsPage, DocsPageHeader } from "@/components/docs-page";
import { blockComponents, blockHeights, blocks } from "@/data/blocks";
import { itemListSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/docs/blocks");

const categories = [...new Set(blocks.flatMap((block) => block.categories ?? []))].sort();

export default function BlocksPage() {
  return (
    <DocsPage>
      <DocsPageHeader
        path="/docs/blocks"
        schema={[itemListSchema(blocks.map((block) => ({ name: block.title, path: `/docs/blocks/${block.name}` })))]}
        eyebrow="Catalogue"
        title="Blocks"
        description="Complete, customizable sections built from the same components. Install one item and the components it uses arrive with it."
        crumbs={[{ label: "Docs", href: "/docs" }, { label: "Blocks" }]}
      >
        <Badge variant="outline">{blocks.length} blocks</Badge>
        <Badge variant="outline">{categories.length} categories</Badge>
      </DocsPageHeader>

      <div className="mt-10">
        <BlockCatalog
          categories={categories}
          items={blocks.map((block) => ({
            name: block.name,
            title: block.title,
            description: block.description,
            category: block.categories?.[0] ?? "Application",
            height: blockHeights[block.name] ?? 800,
            components: blockComponents(block).length,
          }))}
        />
      </div>

      <aside className="mt-16 border border-border bg-muted/30 p-6">
        <h2 className="text-lg font-semibold text-foreground">How blocks differ from components</h2>
        <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-muted-foreground">
          A block is a composed workflow, not a new primitive. It installs into{" "}
          <code className="bg-muted px-1 font-mono text-xs text-foreground">components/blocks</code> and pulls the
          components it uses from the registry. It owns no routing, auth provider, database, or
          product data model: you pass the callbacks and keep the source. Read{" "}
          <Link href="/docs/registry" className="font-medium text-link underline underline-offset-4">
            the registry guide
          </Link>{" "}
          for the item schema and overwrite behavior.
        </p>
      </aside>
    </DocsPage>
  );
}
