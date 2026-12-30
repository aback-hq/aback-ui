"use client";

import { useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function SkeletonSwapExample() {
  const [loading, setLoading] = useState(true);

  return (
    <div className="flex w-full max-w-xs flex-col gap-4">
      <div aria-busy={loading} className="flex h-14 items-center gap-3 border border-border px-3">
        {loading ? <Skeleton className="size-9" /> : <Avatar><AvatarFallback name="Yuki Arai" /></Avatar>}
        {loading ? (
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3 w-36" />
          </div>
        ) : (
          <p className="text-sm font-medium">
            Yuki Arai
            <span className="block text-xs font-normal text-muted-foreground">yuki@example.com</span>
          </p>
        )}
      </div>
      <Button variant="outline" size="sm" className="self-start" onClick={() => setLoading(!loading)}>
        {loading ? "Show the content" : "Show the placeholder"}
      </Button>
    </div>
  );
}
