import type { Metadata } from "next";

import { Badge, Breadcrumbs } from "@aback-ui/ui";

import { JsonLd } from "@/components/json-ld";
import { abackAi, abackGroup, makersAlso, makersNext } from "@/data/products";
import { routeGraph } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/from-the-makers");

const crumbs = [{ label: "From the makers" }];

/**
 * A followed link to another Aback site: a plain anchor with the site's name
 * as its only text. The new tab is announced as a description, so it does not
 * become part of the link text.
 */
function SiteLink({ site, className }: { site: { name: string; url: string }; className: string }) {
  return (
    <a href={site.url} target="_blank" rel="noopener" aria-describedby="new-tab-note" className={className}>
      {site.name}
    </a>
  );
}

const textLink =
  "font-medium text-link underline underline-offset-4 outline-none hover:text-link-hover focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export default function FromTheMakersPage() {
  return (
    <div className="container-page pb-24 pt-10 lg:pt-14">
      <JsonLd data={routeGraph("/from-the-makers", crumbs)} />
      <header className="flex flex-col gap-3 border-b border-border pb-10">
        <p className="text-xs font-medium uppercase tracking-wide text-link">Aback Group</p>
        <h1 className="text-4xl font-bold tracking-tight text-balance text-foreground sm:text-5xl">
          From the makers of Aback UI
        </h1>
        <Breadcrumbs items={[{ label: "Home", href: "/" }, ...crumbs]} />
        <p className="mt-1 max-w-[68ch] text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
          Aback UI gives you the interface. Around it there are still files to convert, images to prepare,
          and a launch to plan, and we make products for those too. Start with these three; the rest of
          our live products follow.
        </p>
      </header>

      <p id="new-tab-note" hidden>
        Opens in a new tab
      </p>

      <section aria-labelledby="next-heading" className="mt-12">
        <h2 id="next-heading" className="text-2xl font-bold tracking-tight text-foreground">
          Where to go next
        </h2>
        <ul className="grid-joined mt-6 grid grid-cols-1 md:grid-cols-3">
          {makersNext.map((product) => (
            <li
              key={product.slug}
              className="border border-border bg-card p-6 transition-colors duration-200 hover:border-primary-300 dark:hover:border-primary-700"
            >
              <h3 className="text-lg font-semibold tracking-tight">
                {/* The link covers the card, while its text stays the product's name. */}
                <SiteLink
                  site={product}
                  className="text-link outline-none after:absolute after:inset-0 hover:text-link-hover focus-visible:after:ring-2 focus-visible:after:ring-focus-ring"
                />
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">{product.line}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="also-heading" className="mt-16">
        <h2 id="also-heading" className="text-2xl font-bold tracking-tight text-foreground">
          Also from us
        </h2>
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {makersAlso.map((product) => (
            <li key={product.slug} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[12rem_minmax(0,1fr)]">
              <h3 className="text-base font-semibold">
                <SiteLink site={product} className={textLink} />
              </h3>
              <div className="flex flex-col items-start gap-2 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
                <p className="text-sm leading-relaxed text-pretty text-muted-foreground">{product.line}</p>
                {product.builtWithAbackUi ? (
                  <Badge variant="outline" className="shrink-0">
                    Built with Aback UI
                  </Badge>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-12 flex flex-wrap items-baseline gap-x-8 gap-y-3 text-base text-foreground">
        <span>
          Need custom software? <SiteLink site={abackAi} className={textLink} />
        </span>
        <SiteLink site={abackGroup} className={textLink} />
      </p>
    </div>
  );
}
