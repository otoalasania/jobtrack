import { z } from "zod";
import { APPLICATION_STATUSES } from "@/lib/application-status";

export const PAGE_SIZES = [25, 50, 100] as const;
export const DEFAULT_PAGE_SIZE = 50;

export const VIEWS = ["table", "board"] as const;
export type View = (typeof VIEWS)[number];

export const SORT_COLUMNS = ["updated", "company", "role", "status", "source", "applied", "followUp"] as const;
export type SortColumn = (typeof SORT_COLUMNS)[number];
export type SortDirection = "asc" | "desc";

// Newest sent first, so editing an old application doesn't move it to the top.
export const DEFAULT_SORT: SortColumn = "applied";

// Text reads best A→Z, dates newest first, statuses in pipeline order.
export const DEFAULT_DIRECTION: Record<SortColumn, SortDirection> = {
  updated: "desc",
  company: "asc",
  role: "asc",
  status: "asc",
  source: "asc",
  applied: "desc",
  followUp: "asc",
};

// Search params come straight from the URL, so anything invalid falls back
// to a sensible default instead of throwing.
export const applicationFiltersSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(APPLICATION_STATUSES).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
  size: z.coerce
    .number()
    .refine((n) => (PAGE_SIZES as readonly number[]).includes(n))
    .catch(DEFAULT_PAGE_SIZE),
  sort: z.enum(SORT_COLUMNS).catch(DEFAULT_SORT),
  dir: z.enum(["asc", "desc"]).optional().catch(undefined),
  view: z.enum(VIEWS).catch("table"),
});

export type ApplicationFilters = z.output<typeof applicationFiltersSchema>;

// Next gives repeated params as arrays (?q=a&q=b); only the first one counts.
export function parseApplicationFilters(
  params: Record<string, string | string[] | undefined>,
): ApplicationFilters {
  const first = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] : value;

  return applicationFiltersSchema.parse({
    q: first(params.q) || undefined,
    status: first(params.status) || undefined,
    page: first(params.page) ?? 1,
    size: first(params.size) ?? DEFAULT_PAGE_SIZE,
    sort: first(params.sort) ?? DEFAULT_SORT,
    dir: first(params.dir) || undefined,
    view: first(params.view) ?? "table",
  });
}

// The URL params for a set of filters, leaving out anything that's already the default.
export function filtersToParams(filters: Partial<ApplicationFilters>) {
  const params = new URLSearchParams();
  if (filters.view === "board") params.set("view", "board");
  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  if (filters.sort && filters.sort !== DEFAULT_SORT) params.set("sort", filters.sort);
  if (filters.dir && filters.sort && filters.dir !== DEFAULT_DIRECTION[filters.sort]) {
    params.set("dir", filters.dir);
  }
  if (filters.size && filters.size !== DEFAULT_PAGE_SIZE) params.set("size", String(filters.size));
  if (filters.page && filters.page > 1) params.set("page", String(filters.page));
  return params;
}
