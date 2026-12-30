import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const sizes = [
  { size: "sm", label: "Small", width: 384 },
  { size: "default", label: "Default", width: 512 },
  { size: "lg", label: "Large", width: 672 },
  { size: "xl", label: "Extra large", width: 896 },
] as const;

export function DialogSizeExample() {
  return (
    <div className="flex flex-wrap gap-2">
      {sizes.map(({ size, label, width }) => (
        <Dialog key={size}>
          <DialogTrigger asChild>
            <Button variant="outline">{label}</Button>
          </DialogTrigger>
          <DialogContent size={size}>
            <DialogHeader>
              <DialogTitle>{label} dialog</DialogTitle>
              <DialogDescription>Up to {width} pixels wide. It shrinks to fit a phone.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      ))}
    </div>
  );
}
