import { Pagination } from "@/components/ui/pagination";

export function PaginationLinksExample() {
  return (
    <Pagination
      page={2}
      pageCount={6}
      hrefFor={(page) => `/docs/components?page=${page}`}
      labels={{ navigation: "Search result pages" }}
    />
  );
}
