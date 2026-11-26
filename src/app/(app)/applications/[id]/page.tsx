import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getOwnedApplication, getStatusHistory } from "@/lib/data/applications";
import { STATUS_LABELS } from "@/lib/application-status";
import { formatDate, formatDateTime, formatSalary } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { DeleteApplicationButton } from "./delete-application-button";

export async function generateMetadata({
  params,
}: PageProps<"/applications/[id]">): Promise<Metadata> {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  const application = session ? await getOwnedApplication(id, session.user.id) : null;
  return { title: application ? `${application.company} · ${application.role}` : "Application" };
}

export default async function ApplicationPage({ params }: PageProps<"/applications/[id]">) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const application = await getOwnedApplication(id, session.user.id);
  if (!application) notFound();

  const history = await getStatusHistory(application.id, session.user.id);

  const details = [
    { label: "Location", value: application.location },
    { label: "Salary", value: formatSalary(application.salaryMin, application.salaryMax) },
    { label: "Applied on", value: formatDate(application.appliedAt) },
    { label: "Follow up on", value: formatDate(application.followUpAt) },
  ];

  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <Link href="/applications" className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to applications
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h1 className="truncate text-2xl font-semibold">{application.company}</h1>
            <StatusBadge status={application.status} />
          </div>
          <p className="mt-1 text-muted-foreground">{application.role}</p>
          {application.url && (
            <a
              href={application.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm break-all underline underline-offset-4"
            >
              View job posting
            </a>
          )}
        </div>
        <div className="flex gap-2">
          <Link
            href={`/applications/${application.id}/edit`}
            className={buttonVariants({ variant: "outline" })}
          >
            Edit
          </Link>
          <DeleteApplicationButton id={application.id} company={application.company} />
        </div>
      </div>

      <dl className="mt-8 grid gap-4 rounded-xl border p-5 sm:grid-cols-2">
        {details.map((item) => (
          <div key={item.label}>
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="mt-1">{item.value ?? "—"}</dd>
          </div>
        ))}
        <div className="sm:col-span-2">
          <dt className="text-sm text-muted-foreground">Notes</dt>
          <dd className="mt-1 whitespace-pre-wrap">{application.notes ?? "—"}</dd>
        </div>
      </dl>

      <section className="mt-8">
        <h2 className="mb-4 text-lg font-semibold">Status history</h2>
        <ol className="space-y-4 border-l pl-6">
          {history.map((entry) => (
            <li key={entry.id} className="relative">
              <span className="absolute top-1.5 -left-[29px] size-2.5 rounded-full bg-foreground" />
              <p className="font-medium">{STATUS_LABELS[entry.status]}</p>
              <p className="text-sm text-muted-foreground">{formatDateTime(entry.changedAt)}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
