import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { applications } from "@/db/schema";
import { auth } from "@/lib/auth";
import { STATUS_LABELS, type ApplicationStatus } from "@/lib/application-status";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Applications · JobTrack" };

const statusVariant: Record<ApplicationStatus, "default" | "secondary" | "destructive" | "outline"> = {
  saved: "outline",
  applied: "secondary",
  interview: "secondary",
  offer: "default",
  rejected: "destructive",
};

export default async function ApplicationsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const rows = await db
    .select({
      id: applications.id,
      company: applications.company,
      role: applications.role,
      status: applications.status,
    })
    .from(applications)
    .where(eq(applications.userId, session.user.id))
    .orderBy(desc(applications.createdAt));

  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Applications</h1>
        <Link href="/applications/new" className={buttonVariants()}>
          New application
        </Link>
      </div>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-muted-foreground">
          No applications yet. Add your first one.
        </p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {rows.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="truncate font-medium">{row.company}</p>
                <p className="truncate text-sm text-muted-foreground">{row.role}</p>
              </div>
              <Badge variant={statusVariant[row.status]}>{STATUS_LABELS[row.status]}</Badge>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
