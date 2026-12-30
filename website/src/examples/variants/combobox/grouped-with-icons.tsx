import { IconDatabase, IconFileText, IconPhoto, IconTable } from "@tabler/icons-react";

import { Combobox } from "@/components/ui/combobox";
import { Field } from "@/components/ui/field";

const sources = [
  { value: "docs", label: "Shared documents", group: "Files", icon: <IconFileText className="size-4" /> },
  { value: "images", label: "Image library", group: "Files", icon: <IconPhoto className="size-4" /> },
  { value: "orders", label: "Orders", group: "Databases", icon: <IconDatabase className="size-4" /> },
  { value: "customers", label: "Customers", group: "Databases", icon: <IconDatabase className="size-4" /> },
  { value: "budget", label: "Budget 2026", group: "Spreadsheets", icon: <IconTable className="size-4" /> },
];

export function ComboboxGroupedExample() {
  return (
    <Field className="w-full max-w-sm" label="Data source">
      <Combobox
        options={sources}
        defaultValue="orders"
        searchPlaceholder="Search sources"
        emptyMessage="No source matches that search."
      />
    </Field>
  );
}
