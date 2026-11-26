import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { listApplications } from "@/lib/data/applications";
import { parseApplicationFilters } from "@/lib/validations/application-filters";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { Pagination } from "@/components/pagination";
import { buttonVariants } from "@/components/ui/button";
import { ApplicationFilters } from "./application-filters";

export const metadata = { title: "Applications · JobTrack" };

export default async function ApplicationsPage({ searchParams }: PageProps<"/applications">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const filters = parseApplicationFilters(await searchParams);
  const { rows, total, pageCount } = await listApplications(session.user.id, filters);

  // Asking for page 9 of 3 (e.g. after deleting rows) sends you to the last real page.
  if (filters.page > pageCount) {
    const params = new URLSearchParams();
    if (filters.q) params.set("q", filters.q);
    if (filters.status) params.set("status", filters.status);
    if (pageCount > 1) params.set("page", String(pageCount));
    redirect(`/applications?${params}`);
  }

  const isFiltered = Boolean(filters.q || filters.status);

  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Applications</h1>
          <p className="text-sm text-muted-foreground">
            {total} {total === 1 ? "application" : "applications"}
            {isFiltered && " found"}
          </p>
        </div>
        <Link href="/applications/new" className={buttonVariants()}>
          New application
        </Link>
      </div>

      <Suspense>
        <ApplicationFilters />
      </Suspense>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          {isFiltered ? (
            <>
              No applications match your filters.{" "}
              <Link href="/applications" className="text-foreground underline underline-offset-4">
                Clear filters
              </Link>
            </>
          ) : (
            "No applications yet. Add your first one."
          )}
        </div>
      ) : (
        <ul className="divide-y overflow-hidden rounded-xl border">
          {rows.map((row) => (
            <li key={row.id}>
              <Link
                href={`/applications/${row.id}`}
                className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-muted/50"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium">{row.company}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {row.role}
                    {row.location && ` · ${row.location}`}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    {formatDate(row.updatedAt)}
                  </span>
                  <StatusBadge status={row.status} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Pagination
        page={filters.page}
        pageCount={pageCount}
        params={{ q: filters.q, status: filters.status }}
      />
    </main>
  );
}
