"use client";

import { useState } from "react";

import { SegmentedControl, SegmentedControlItem } from "@/components/ui/segmented-control";

const tasks = [
  { name: "Book the venue", done: true },
  { name: "Send invitations", done: false },
  { name: "Order name badges", done: false },
];

export function SegmentedControlFilterExample() {
  const [filter, setFilter] = useState("all");
  const visible = tasks.filter((task) => filter === "all" || task.done === (filter === "done"));

  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <SegmentedControl aria-label="Show tasks" size="sm" value={filter} onValueChange={setFilter}>
        <SegmentedControlItem value="all">All</SegmentedControlItem>
        <SegmentedControlItem value="open">Open</SegmentedControlItem>
        <SegmentedControlItem value="done">Done</SegmentedControlItem>
      </SegmentedControl>
      <ul className="divide-y divide-border border border-border text-sm">
        {visible.map((task) => (
          <li key={task.name} className="px-3 py-2">
            {task.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
