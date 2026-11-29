import { BarList } from "@/components/ui/bar-list";

/** Example data: page views for a week on a documentation site. */
const pages = [
  { label: "/docs/components/button", value: 4210, href: "/docs/components/button" },
  { label: "/docs/components/dialog", value: 2875, href: "/docs/components/dialog" },
  { label: "/docs/installation", value: 2140, href: "/docs/installation" },
  { label: "/docs/blocks/pricing", value: 980, href: "/docs/blocks/pricing" },
  { label: "/themes", value: 615, href: "/themes" },
];

const referrers = [
  { label: "Search", value: 6120, note: "+8%" },
  { label: "Direct", value: 2440, note: "-3%" },
  { label: "GitHub", value: 1305, note: "+21%" },
];

export function BarListExample() {
  return (
    <div className="grid w-full max-w-3xl gap-10 md:grid-cols-2">
      <section aria-labelledby="bar-list-pages" className="flex flex-col gap-4">
        <p id="bar-list-pages" className="text-sm font-semibold text-foreground">
          Top pages <span className="font-normal text-muted-foreground">(example data)</span>
        </p>
        <BarList items={pages} aria-labelledby="bar-list-pages" />
      </section>
      <section aria-labelledby="bar-list-referrers" className="flex flex-col gap-4">
        <p id="bar-list-referrers" className="text-sm font-semibold text-foreground">
          Referrers, week on week <span className="font-normal text-muted-foreground">(example data)</span>
        </p>
        <BarList items={referrers} aria-labelledby="bar-list-referrers" />
      </section>
    </div>
  );
}
