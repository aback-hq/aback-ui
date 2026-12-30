"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const files = ["brief.pdf", "budget.csv", "launch-notes.md"];

export function TableSelectableExample() {
  const [selected, setSelected] = useState(["budget.csv"]);
  const all = selected.length === files.length;
  const has = (file: string) => selected.includes(file);
  const toggle = (file: string) =>
    setSelected(has(file) ? selected.filter((name) => name !== file) : [...selected, file]);

  return (
    <Table aria-label="Files" className="max-w-md">
      <TableHeader>
        <TableRow>
          <TableHead className="w-10">
            <Checkbox
              className="block"
              aria-label="Select all files"
              checked={all || (selected.length > 0 && "indeterminate")}
              onCheckedChange={() => setSelected(all ? [] : files)}
            />
          </TableHead>
          <TableHead>{selected.length} selected</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {files.map((file) => (
          <TableRow key={file} data-state={has(file) ? "selected" : undefined}>
            <TableCell>
              <Checkbox className="block" aria-label={`Select ${file}`} checked={has(file)} onCheckedChange={() => toggle(file)} />
            </TableCell>
            <TableCell>{file}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
