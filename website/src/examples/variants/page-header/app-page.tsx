"use client";

import { useState } from "react";
import { IconPlus } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";

export function PageHeaderAppPageExample() {
  const [drafts, setDrafts] = useState(3);

  // Leave out `as` on a real page, so the title is the page's h1.
  return (
    <PageHeader
      as="h3"
      size="sm"
      actionsPlacement="end"
      className="w-full"
      title="Campaigns"
      description={`${drafts} drafts and 8 sent campaigns.`}
      actions={
        <Button onClick={() => setDrafts(drafts + 1)}>
          <IconPlus aria-hidden="true" />
          New campaign
        </Button>
      }
    />
  );
}
