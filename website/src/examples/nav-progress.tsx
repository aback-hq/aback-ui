"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { NavProgress } from "@/components/ui/nav-progress";

/** Example loading times. The quick one is over before the bar would show. */
const QUICK_MS = 100;
const SLOW_MS = 3000;

export function NavProgressExample() {
  const [loading, setLoading] = useState<number | null>(null);

  // Stands in for your router, which knows when a page starts and stops loading.
  useEffect(() => {
    if (loading === null) return;
    const timer = setTimeout(() => setLoading(null), loading);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <NavProgress active={loading !== null} />
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => setLoading(SLOW_MS)} loading={loading === SLOW_MS}>
          Load a slow page
        </Button>
        <Button type="button" variant="outline" onClick={() => setLoading(QUICK_MS)}>
          Load a quick page
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Watch the top edge of the window. The slow page takes three seconds and shows the bar. The quick one arrives
        first, so nothing shows. This example only pretends to load.
      </p>
    </div>
  );
}
