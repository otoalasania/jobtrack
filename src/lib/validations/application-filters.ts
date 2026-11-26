import { z } from "zod";
import { APPLICATION_STATUSES } from "@/lib/application-status";

export const PAGE_SIZE = 10;

// Search params come straight from the URL, so anything invalid falls back
// to a sensible default instead of throwing.
export const applicationFiltersSchema = z.object({
  q: z.string().trim().max(100).optional().catch(undefined),
  status: z.enum(APPLICATION_STATUSES).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).catch(1),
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
  });
}
