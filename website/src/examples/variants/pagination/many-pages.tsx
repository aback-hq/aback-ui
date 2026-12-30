"use client";

import { useState } from "react";

import { Pagination } from "@/components/ui/pagination";

export function PaginationManyPagesExample() {
  const [page, setPage] = useState(24);

  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination
        page={page}
        pageCount={48}
        siblingCount={2}
        onPageChange={setPage}
        labels={{ navigation: "Order pages", previous: "Newer", next: "Older" }}
      />
      <p role="status" className="text-xs tabular-nums text-muted-foreground">
        Orders {(page - 1) * 25 + 1} to {page * 25} of 1,200
      </p>
    </div>
  );
}
