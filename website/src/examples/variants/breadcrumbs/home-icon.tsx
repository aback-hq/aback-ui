import { IconHome } from "@tabler/icons-react";

import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export function BreadcrumbsHomeIconExample() {
  return (
    <Breadcrumbs
      aria-label="Breadcrumb with a home icon"
      items={[
        { label: <IconHome aria-label="Home" className="size-4" />, href: "/" },
        { label: "Blocks", href: "/docs/blocks" },
        { label: "Sign-in form" },
      ]}
    />
  );
}
