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
      <ul className="border-t md:hidden">
        {rows.map((row) => (
          <ApplicationCard key={row.id} application={row} onOpen={() => onOpen(row)} />
        ))}
      </ul>
      <div className="hidden overflow-x-auto border-t md:block">
        <table className="w-full min-w-[64rem] text-sm">
          <thead className="border-b text-left">
            <tr>
              <th className="w-12 border-r pl-3.5">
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
                    <th key={column.label} className="border-r px-3 py-3 font-bold whitespace-nowrap last:border-r-0">
                      {column.label}
                    </th>
                  );
                }
                const active = filters.sort === column.sort;
                const Arrow = direction === "asc" ? ArrowUpIcon : ArrowDownIcon;
                return (
                  <th
                    key={column.label}
                    className="border-r px-3 py-3 font-bold whitespace-nowrap last:border-r-0"
                    aria-sort={active ? (direction === "asc" ? "ascending" : "descending") : undefined}
                  >
                    <Link
                      href={sortHref(column.sort)}
                      scroll={false}
                      className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                    >
                      {column.label}
                      {active && <Arrow className="size-3.5" strokeWidth={3} />}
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
