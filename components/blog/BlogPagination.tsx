import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

export function buildBlogListHref(page: number): string {
  if (page <= 1) return "/blog";
  return `/blog?page=${page}`;
}

function visiblePages(
  current: number,
  total: number
): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const out: (number | "ellipsis")[] = [];
  out.push(1);
  const window = 1;
  const start = Math.max(2, current - window);
  const end = Math.min(total - 1, current + window);
  if (start > 2) {
    out.push("ellipsis");
  }
  for (let p = start; p <= end; p++) {
    out.push(p);
  }
  if (end < total - 1) {
    out.push("ellipsis");
  }
  out.push(total);
  return out;
}

type BlogPaginationProps = {
  currentPage: number;
  totalPages: number;
};

export function BlogPagination({ currentPage, totalPages }: BlogPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = visiblePages(currentPage, totalPages);

  return (
    <Pagination className="mt-12">
      <PaginationContent className="flex-wrap justify-center gap-1">
        <PaginationItem>
          {currentPage <= 1 ? (
            <span
              className={cn(
                buttonVariants({ variant: "ghost", size: "default" }),
                "pointer-events-none gap-1 pl-1.5! opacity-40"
              )}
              aria-disabled
            >
              <ChevronLeftIcon data-icon="inline-start" className="size-4" />
              <span className="hidden sm:inline">Previous</span>
            </span>
          ) : (
            <PaginationPrevious href={buildBlogListHref(currentPage - 1)} />
          )}
        </PaginationItem>

        {pages.map((item, idx) =>
          item === "ellipsis" ? (
            <PaginationItem key={`e-${idx}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink
                href={buildBlogListHref(item)}
                isActive={item === currentPage}
                size="icon"
              >
                {item}
              </PaginationLink>
            </PaginationItem>
          )
        )}

        <PaginationItem>
          {currentPage >= totalPages ? (
            <span
              className={cn(
                buttonVariants({ variant: "ghost", size: "default" }),
                "pointer-events-none gap-1 pr-1.5! opacity-40"
              )}
              aria-disabled
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRightIcon data-icon="inline-end" className="size-4" />
            </span>
          ) : (
            <PaginationNext href={buildBlogListHref(currentPage + 1)} />
          )}
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
