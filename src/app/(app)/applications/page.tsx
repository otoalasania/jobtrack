import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOwnedApplication, listApplications } from "@/lib/data/applications";
import { parseApplicationFilters } from "@/lib/validations/application-filters";
import { Pagination } from "@/components/pagination";
import { ApplicationFilters } from "./application-filters";
import { ApplicationsBoard } from "./applications-board";

export const metadata = { title: "Applications" };

export default async function ApplicationsPage({ searchParams }: PageProps<"/applications">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const params = await searchParams;
  const filters = parseApplicationFilters(params);
  const { rows, total, pageCount } = await listApplications(session.user.id, filters);

  // Asking for page 9 of 3 (e.g. after deleting rows) sends you to the last real page.
  if (filters.page > pageCount) {
    const query = new URLSearchParams();
    if (filters.q) query.set("q", filters.q);
    if (filters.status) query.set("status", filters.status);
    if (pageCount > 1) query.set("page", String(pageCount));
    redirect(`/applications?${query}`);
  }

  // ?edit=<id> opens that application, even if it isn't on this page.
  const editId = typeof params.edit === "string" ? params.edit : null;
  const editing = editId
    ? (rows.find((row) => row.id === editId) ?? (await getOwnedApplication(editId, session.user.id)))
    : null;
  const initialPanel = editing
    ? { mode: "edit" as const, application: editing }
    : params.new !== undefined
      ? { mode: "new" as const }
      : null;

  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <ApplicationsBoard
        rows={rows}
        total={total}
        isFiltered={Boolean(filters.q || filters.status)}
        initialPanel={initialPanel}
        filters={
          <Suspense>
            <ApplicationFilters />
          </Suspense>
        }
        pagination={
          <Pagination
            page={filters.page}
            pageCount={pageCount}
            params={{ q: filters.q, status: filters.status }}
          />
        }
      />
    </main>
  );
}
