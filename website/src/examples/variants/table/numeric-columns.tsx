import {
  Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

const rows = [
  { item: "Seats", quantity: 12, price: "$108.00" },
  { item: "Storage, GB", quantity: 250, price: "$25.00" },
  { item: "Priority support", quantity: 1, price: "$49.00" },
];

export function TableNumericExample() {
  return (
    <Table className="max-w-xl">
      <TableCaption>Usage for November 2026</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Item</TableHead>
          <TableHead numeric>Quantity</TableHead>
          <TableHead numeric>Price</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.item}>
            <TableCell>{row.item}</TableCell>
            <TableCell numeric>{row.quantity}</TableCell>
            <TableCell numeric>{row.price}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>Total</TableCell>
          <TableCell numeric>$182.00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
