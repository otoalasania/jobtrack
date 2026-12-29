"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import {
  filtersToParams,
  PAGE_SIZES,
  type ApplicationFilters,
} from "@/lib/validations/application-filters";
import { buttonVariants } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const sizeItems = PAGE_SIZES.map((size) => ({ value: String(size), label: `${size} rows` }));

type TableFooterProps = {
  filters: ApplicationFilters;
  total: number;
  pageCount: number;
};

function hrefFor(filters: ApplicationFilters) {
  const params = filtersToParams(filters);
  return `/applications${params.size ? `?${params}` : ""}`;
}

export function TableFooter({ filters, total, pageCount }: TableFooterProps) {
  const router = useRouter();
  if (total === 0) return null;

  const first = (filters.page - 1) * filters.size + 1;
  const last = Math.min(filters.page * filters.size, total);
  const linkClass = buttonVariants({ variant: "outline", size: "icon-sm" });

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t bg-secondary px-3 py-2.5 text-sm sm:px-4">
      <p className="tabular-nums">
        {first}–{last} of {total}
      </p>
      <div className="flex items-center gap-2">
        <Select
          items={sizeItems}
          value={String(filters.size)}
          onValueChange={(value) =>
            value && router.push(hrefFor({ ...filters, size: Number(value), page: 1 }), { scroll: false })
          }
        >
          <SelectTrigger size="sm" aria-label="Rows per page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {sizeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {pageCount > 1 && (
          <nav aria-label="Pagination" className="flex items-center gap-1">
            {filters.page > 1 ? (
              <Link href={hrefFor({ ...filters, page: filters.page - 1 })} className={linkClass} aria-label="Previous page">
                <ChevronLeftIcon />
              </Link>
            ) : (
              <span aria-disabled className={`${linkClass} pointer-events-none opacity-50`}>
                <ChevronLeftIcon />
              </span>
            )}
            <span className="px-1 tabular-nums">
              Page {filters.page} of {pageCount}
            </span>
            {filters.page < pageCount ? (
              <Link href={hrefFor({ ...filters, page: filters.page + 1 })} className={linkClass} aria-label="Next page">
                <ChevronRightIcon />
              </Link>
            ) : (
              <span aria-disabled className={`${linkClass} pointer-events-none opacity-50`}>
                <ChevronRightIcon />
              </span>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
