import { DocsNav } from "@/components/docs-nav";

/** The documentation tree beside every docs page from the md breakpoint up. */
export function DocsSidebar() {
  return (
    <div className="sticky top-16 -ml-2.5 hidden h-[calc(100dvh-4rem)] border-r border-separator pr-3 md:block">
      <DocsNav label="Documentation" />
    </div>
  );
}
