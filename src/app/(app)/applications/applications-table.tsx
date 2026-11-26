import Link from "next/link";
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import type { Application } from "@/db/schema";
import {
  DEFAULT_DIRECTION,
  filtersToParams,
  type ApplicationFilters,
  type SortColumn,
} from "@/lib/validations/application-filters";
import { ApplicationRow } from "./application-row";

// Location has no sort: ordering by city is rarely useful.
const columns: { label: string; sort?: SortColumn }[] = [
  { label: "Company", sort: "company" },
  { label: "Role", sort: "role" },
  { label: "Status", sort: "status" },
  { label: "Source", sort: "source" },
  { label: "Location" },
  { label: "Applied", sort: "applied" },
  { label: "Follow up", sort: "followUp" },
];

type ApplicationsTableProps = {
  rows: Application[];
  filters: ApplicationFilters;
  onOpen: (application: Application) => void;
};

export function ApplicationsTable({ rows, filters, onOpen }: ApplicationsTableProps) {
  const direction = filters.dir ?? DEFAULT_DIRECTION[filters.sort];

  function sortHref(sort: SortColumn) {
    // Clicking the active column flips it; a new column starts in its natural order.
    const dir =
      filters.sort === sort ? (direction === "asc" ? "desc" : "asc") : DEFAULT_DIRECTION[sort];
    const params = filtersToParams({ ...filters, sort, dir, page: 1 });
    return `/applications${params.size ? `?${params}` : ""}`;
  }

  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[56rem] text-sm">
        <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            {columns.map((column) => {
              if (!column.sort) {
                return (
                  <th key={column.label} className="px-3 py-2 font-medium">
                    {column.label}
                  </th>
                );
              }
              const active = filters.sort === column.sort;
              const Arrow = direction === "asc" ? ArrowUpIcon : ArrowDownIcon;
              return (
                <th
                  key={column.label}
                  className="px-3 py-2 font-medium"
                  aria-sort={active ? (direction === "asc" ? "ascending" : "descending") : undefined}
                >
                  <Link
                    href={sortHref(column.sort)}
                    scroll={false}
                    className={`inline-flex items-center gap-1 hover:text-foreground ${active ? "text-foreground" : ""}`}
                  >
                    {column.label}
                    {active && <Arrow className="size-3" />}
                  </Link>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <ApplicationRow key={row.id} application={row} onOpen={() => onOpen(row)} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
