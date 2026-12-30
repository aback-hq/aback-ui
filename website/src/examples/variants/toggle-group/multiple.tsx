"use client";

import { useState } from "react";
import { IconBold, IconItalic, IconUnderline } from "@tabler/icons-react";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

export function ToggleGroupMultipleExample() {
  const [format, setFormat] = useState<string[]>(["bold"]);

  return (
    <div className="flex flex-col items-center gap-4">
      <ToggleGroup type="multiple" value={format} onValueChange={setFormat} aria-label="Text style">
        <ToggleGroupItem value="bold" aria-label="Bold">
          <IconBold aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Italic">
          <IconItalic aria-hidden="true" />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Underline">
          <IconUnderline aria-hidden="true" />
        </ToggleGroupItem>
      </ToggleGroup>
      <p
        className={cn(
          "text-sm",
          format.includes("bold") && "font-bold",
          format.includes("italic") && "italic",
          format.includes("underline") && "underline",
        )}
      >
        Meeting moved to Thursday
      </p>
    </div>
  );
}
