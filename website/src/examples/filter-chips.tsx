"use client";

import { useState } from "react";
import { IconBrowser, IconDeviceDesktop, IconDeviceMobile, IconTerminal2 } from "@tabler/icons-react";

import { FilterChip, FilterChips } from "@/components/ui/filter-chips";

const templates = [
  { name: "Launch checklist", status: "live", platforms: ["web"] },
  { name: "Release notes", status: "live", platforms: ["web", "cli"] },
  { name: "Store listing", status: "review", platforms: ["mobile"] },
  { name: "Beta invite", status: "review", platforms: ["web", "desktop"] },
  { name: "Migration guide", status: "draft", platforms: ["cli"] },
];

const statuses = [
  { value: "live", label: "Live" },
  { value: "review", label: "In review" },
  { value: "draft", label: "Draft" },
];

const platforms = [
  { value: "web", label: "Web", icon: <IconBrowser /> },
  { value: "mobile", label: "Mobile", icon: <IconDeviceMobile /> },
  { value: "desktop", label: "Desktop", icon: <IconDeviceDesktop /> },
  { value: "cli", label: "Command line", icon: <IconTerminal2 /> },
];

export function FilterChipsExample() {
  const [status, setStatus] = useState("live");
  const [chosen, setChosen] = useState<string[]>([]);

  const results = templates.filter(
    (template) =>
      (!status || template.status === status) &&
      (!chosen.length || chosen.some((platform) => template.platforms.includes(platform))),
  );

  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h3 id="template-status" className="text-xs font-medium text-muted-foreground">
          Status
        </h3>
        {/* Pressing the chosen chip again clears it and shows every status. */}
        <FilterChips type="single" value={status} onValueChange={setStatus} aria-labelledby="template-status">
          {statuses.map(({ value, label }) => (
            <FilterChip
              key={value}
              value={value}
              count={templates.filter((template) => template.status === value).length}
            >
              {label}
            </FilterChip>
          ))}
        </FilterChips>
      </div>

      <FilterChips type="multiple" value={chosen} onValueChange={setChosen} label="Platform" scroll>
        {platforms.map(({ value, label, icon }) => (
          <FilterChip key={value} value={value} icon={icon}>
            {label}
          </FilterChip>
        ))}
      </FilterChips>

      <div className="border border-border bg-card">
        <p role="status" className="border-b border-border px-4 py-2.5 text-xs text-muted-foreground">
          {results.length === 1 ? "1 template" : `${results.length} templates`}
        </p>
        {results.length ? (
          <ul className="divide-y divide-border">
            {results.map((template) => (
              <li key={template.name} className="px-4 py-2.5 text-sm font-medium">
                {template.name}
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">
            No template matches. Clear a filter to see more.
          </p>
        )}
      </div>
    </div>
  );
}
