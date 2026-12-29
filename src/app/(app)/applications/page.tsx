import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  getOwnedApplication,
  listApplications,
  listBoardApplications,
} from "@/lib/data/applications";
import { filtersToParams, parseApplicationFilters } from "@/lib/validations/application-filters";
import { userToday } from "@/lib/user-today";
import { ApplicationsBoard } from "./applications-board";

export const metadata = { title: "Applications" };

export default async function ApplicationsPage({ searchParams }: PageProps<"/applications">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const params = await searchParams;
  const filters = parseApplicationFilters(params);

  // The board shows everything at once; the table is paged.
  const { rows, total, pageCount } =
    filters.view === "board"
      ? await listBoardApplications(session.user.id, filters.q).then((rows) => ({
          rows,
          total: rows.length,
          pageCount: 1,
        }))
      : await listApplications(session.user.id, filters);

  // Asking for page 9 of 3 (e.g. after deleting rows) sends you to the last real page.
  if (filters.page > pageCount) {
    redirect(`/applications?${filtersToParams({ ...filters, page: pageCount })}`);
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
    <main className="mx-auto w-full max-w-7xl p-3 pb-8 sm:p-6">
      <ApplicationsBoard
        rows={rows}
        total={total}
        pageCount={pageCount}
        filters={filters}
        initialPanel={initialPanel}
        today={await userToday()}
      />
    </main>
  );
}
