import { Select } from "@/components/ui/select";

export function SelectWidthExample() {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <label htmlFor="rows-per-page">Rows per page</label>
      <Select id="rows-per-page" size="sm" containerClassName="w-20" defaultValue="25">
        <option value="10">10</option>
        <option value="25">25</option>
        <option value="50">50</option>
        <option value="100">100</option>
      </Select>
    </div>
  );
}
