import { IconMenu2 } from "@tabler/icons-react";

import { Button } from "@/components/ui/button";
import {
  Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger,
} from "@/components/ui/sheet";

const links = [
  { href: "/docs", label: "Documentation" },
  { href: "/docs/components", label: "Components" },
  { href: "/docs/blocks", label: "Blocks" },
  { href: "/blog", label: "Blog" },
];

export function SheetNavigationExample() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Open menu">
          <IconMenu2 aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" padding="none" aria-describedby={undefined}>
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Main" className="flex flex-col divide-y divide-border">
          {links.map((link) => (
            <SheetClose key={link.href} asChild>
              <a href={link.href} className="px-5 py-3.5 text-sm font-medium hover:bg-muted">
                {link.label}
              </a>
            </SheetClose>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
