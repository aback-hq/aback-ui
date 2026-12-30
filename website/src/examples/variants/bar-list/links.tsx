import { BarList } from "@/components/ui/bar-list";

const pages = [
  { label: "/docs/components", href: "/docs/components", value: 1840 },
  { label: "/docs/installation", href: "/docs/installation", value: 1215 },
  { label: "/docs/theming", href: "/docs/theming", value: 640 },
  { label: "/blog", href: "/blog", value: 385 },
];

export function BarListLinksExample() {
  return <BarList items={pages} aria-label="Views by page" className="w-full max-w-sm" />;
}
