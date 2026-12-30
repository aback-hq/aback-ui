import { Skeleton } from "@/components/ui/skeleton";

export function SkeletonCardExample() {
  return (
    <div role="status" className="w-full max-w-xs border border-border bg-card">
      <span className="sr-only">Loading article</span>
      <Skeleton className="aspect-video w-full" />
      <div className="flex flex-col gap-3 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-5/6" />
        <Skeleton className="mt-2 h-3 w-24" />
      </div>
    </div>
  );
}
