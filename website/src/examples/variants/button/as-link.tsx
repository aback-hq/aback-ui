import { IconArrowRight } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";

export function ButtonAsLinkExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild>
        <a href="/docs/installation">
          Get started
          <IconArrowRight aria-hidden="true" />
        </a>
      </Button>
      <Button asChild variant="outline">
        <a href="/docs/components">Browse components</a>
      </Button>
    </div>
  );
}
