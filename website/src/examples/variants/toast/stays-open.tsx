"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toaster";

export function ToastStaysOpenExample() {
  return (
    <Button
      variant="outline"
      onClick={() =>
        toast.error("Two files were not uploaded", {
          id: "upload-errors",
          description: "Check your connection, then try them again.",
          duration: Infinity,
          action: { label: "Try again", onClick: () => toast.success("Both files uploaded") },
        })
      }
    >
      Upload files
    </Button>
  );
}
