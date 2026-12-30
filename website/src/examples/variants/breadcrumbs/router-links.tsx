import Link from "next/link";

import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export function BreadcrumbsRouterLinksExample() {
  return (
    <Breadcrumbs
      aria-label="Breadcrumb with router links"
      linkComponent={Link}
      items={[
        { label: "Docs", href: "/docs" },
        { label: "Components", href: "/docs/components" },
        { label: "Breadcrumbs" },
      ]}
    />
  );
}
