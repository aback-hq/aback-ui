import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function TableEmptyExample() {
  return (
    <Table aria-label="Webhooks" className="max-w-2xl">
      <TableHeader>
        <TableRow>
          <TableHead>Address</TableHead>
          <TableHead>Event</TableHead>
          <TableHead>Last delivery</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={3} className="p-0">
            <EmptyState
              className="border-0"
              title="No webhooks yet"
              description="Add one to hear about new orders as they happen."
              action={
                <Button asChild size="sm">
                  <a href="/docs">Read the guide</a>
                </Button>
              }
            />
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}
