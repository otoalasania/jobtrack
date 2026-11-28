import Link from "next/link";
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import type { Application } from "@/db/schema";
import {
  DEFAULT_DIRECTION,
  filtersToParams,
  type ApplicationFilters,
  type SortColumn,
} from "@/lib/validations/application-filters";
import { Checkbox } from "@/components/ui/checkbox";
import { ApplicationCard, ApplicationRow } from "./application-row";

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
  selected: Set<string>;
  onSelect: (index: number, checked: boolean, shiftKey: boolean) => void;
  onSelectAll: (checked: boolean) => void;
};

export function ApplicationsTable({
  rows,
  filters,
  onOpen,
  selected,
  onSelect,
  onSelectAll,
}: ApplicationsTableProps) {
  const selectedCount = rows.filter((row) => selected.has(row.id)).length;
  const direction = filters.dir ?? DEFAULT_DIRECTION[filters.sort];

  function sortHref(sort: SortColumn) {
    // Clicking the active column flips it; a new column starts in its natural order.
    const dir =
      filters.sort === sort ? (direction === "asc" ? "desc" : "asc") : DEFAULT_DIRECTION[sort];
    const params = filtersToParams({ ...filters, sort, dir, page: 1 });
    return `/applications${params.size ? `?${params}` : ""}`;
  }

  return (
    <>
      <ul className="grid gap-2 md:hidden">
        {rows.map((row) => (
          <ApplicationCard key={row.id} application={row} onOpen={() => onOpen(row)} />
        ))}
      </ul>
      <div className="hidden overflow-x-auto rounded-xl border md:block">
        <table className="w-full min-w-[56rem] text-sm">
          <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="w-10 py-2 pl-3">
                <Checkbox
                  checked={selectedCount > 0 && selectedCount === rows.length}
                  indeterminate={selectedCount > 0 && selectedCount < rows.length}
                  onCheckedChange={(checked) => onSelectAll(checked)}
                  aria-label="Select all on this page"
                />
              </th>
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
            {rows.map((row, index) => (
              <ApplicationRow
                key={row.id}
                application={row}
                selected={selected.has(row.id)}
                onSelect={(checked, shiftKey) => onSelect(index, checked, shiftKey)}
                onOpen={() => onOpen(row)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
