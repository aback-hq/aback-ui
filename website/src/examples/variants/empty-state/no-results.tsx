"use client";

import { useState } from "react";
import { IconSearchOff } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";

const people = ["Asha Menon", "Tomas Lind", "Yuki Arai"];

export function EmptyStateNoResultsExample() {
  const [query, setQuery] = useState("Zed");
  const matches = people.filter((name) => name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <Input aria-label="Search people" value={query} onChange={(event) => setQuery(event.target.value)} />
      {matches.length > 0 ? (
        <ul className="divide-y divide-border border border-border text-sm">
          {matches.map((name) => (
            <li key={name} className="px-3 py-2">
              {name}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<IconSearchOff aria-hidden="true" />}
          title={`Nobody matches "${query}"`}
          action={<Button onClick={() => setQuery("")}>Clear search</Button>}
        />
      )}
    </div>
  );
}
