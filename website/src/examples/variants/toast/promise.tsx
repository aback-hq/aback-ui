"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";

async function exportOrders() {
  await new Promise((resolve) => setTimeout(resolve, 1500));
  return { rows: 1284 };
}

export function ToastPromiseExample() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.promise(exportOrders(), {
          loading: "Exporting orders",
          success: ({ rows }) => `Exported ${rows} orders`,
          error: "The export failed. Try again.",
        })
      }
    >
      Export orders
    </Button>
  );
}
