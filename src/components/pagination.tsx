import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

type PaginationProps = {
  page: number;
  pageCount: number;
  // Current search params, so filters survive when changing pages.
  params: Record<string, string | undefined>;
};

function hrefFor(page: number, params: PaginationProps["params"]) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value) search.set(key, value);
  }
  if (page > 1) search.set("page", String(page));
  const query = search.toString();
  return query ? `?${query}` : "?";
}

export function Pagination({ page, pageCount, params }: PaginationProps) {
  if (pageCount <= 1) return null;

  const linkClass = buttonVariants({ variant: "outline", size: "sm" });
  const disabledClass = `${linkClass} pointer-events-none opacity-50`;

  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between">
      {page > 1 ? (
        <Link href={hrefFor(page - 1, params)} className={linkClass}>
          <ChevronLeftIcon /> Previous
        </Link>
      ) : (
        <span aria-disabled className={disabledClass}>
          <ChevronLeftIcon /> Previous
        </span>
      )}
      <p className="text-sm text-muted-foreground">
        Page {page} of {pageCount}
      </p>
      {page < pageCount ? (
        <Link href={hrefFor(page + 1, params)} className={linkClass}>
          Next <ChevronRightIcon />
        </Link>
      ) : (
        <span aria-disabled className={disabledClass}>
          Next <ChevronRightIcon />
        </span>
      )}
    </nav>
  );
}
