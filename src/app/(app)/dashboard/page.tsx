import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDashboardData } from "@/lib/data/dashboard";
import { APPLICATION_STATUSES, STATUS_LABELS, type ApplicationStatus } from "@/lib/application-status";
import { formatDate, formatDateTime } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";

export const metadata = { title: "Dashboard · JobTrack" };

const barColor: Record<ApplicationStatus, string> = {
  saved: "bg-zinc-400",
  applied: "bg-sky-500",
  interview: "bg-amber-500",
  offer: "bg-emerald-500",
  rejected: "bg-red-400",
};

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const data = await getDashboardData(session.user.id);
  const firstName = session.user.name.split(" ")[0];

  const stats = [
    { label: "Total", value: data.total },
    { label: "Sent", value: data.sent },
    { label: "Interviews", value: data.byStatus.interview },
    { label: "Response rate", value: data.responseRate === null ? "—" : `${data.responseRate}%` },
  ];

  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Hi {firstName} 👋</h1>
        <Link href="/applications/new" className={buttonVariants()}>
          New application
        </Link>
      </div>

      {data.total === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <p className="font-medium">Nothing tracked yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first application and your stats will show up here.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-xl border p-4">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{stat.value}</p>
              </div>
            ))}
          </div>

          <section className="rounded-xl border p-5">
            <h2 className="mb-4 font-semibold">By status</h2>
            <ul className="grid gap-3">
              {APPLICATION_STATUSES.map((status) => {
                const value = data.byStatus[status];
                const width = data.total ? (value / data.total) * 100 : 0;
                return (
                  <li key={status}>
                    <Link
                      href={`/applications?status=${status}`}
                      className="group grid grid-cols-[6rem_1fr_2rem] items-center gap-3 text-sm"
                    >
                      <span className="text-muted-foreground group-hover:text-foreground">
                        {STATUS_LABELS[status]}
                      </span>
                      <span className="h-2 overflow-hidden rounded-full bg-muted">
                        <span
                          className={`block h-full rounded-full ${barColor[status]}`}
                          style={{ width: `${width}%` }}
                        />
                      </span>
                      <span className="text-right tabular-nums">{value}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="rounded-xl border p-5">
              <h2 className="mb-4 font-semibold">Upcoming follow-ups</h2>
              {data.followUps.length === 0 ? (
                <p className="text-sm text-muted-foreground">No follow-ups planned.</p>
              ) : (
                <ul className="grid gap-3">
                  {data.followUps.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-4 text-sm">
                      <Link href={`/applications/${item.id}`} className="min-w-0 hover:underline">
                        <p className="truncate font-medium">{item.company}</p>
                        <p className="truncate text-muted-foreground">{item.role}</p>
                      </Link>
                      <span className="shrink-0 text-muted-foreground">
                        {formatDate(item.followUpAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border p-5">
              <h2 className="mb-4 font-semibold">Recent activity</h2>
              <ul className="grid gap-3">
                {data.recentActivity.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between gap-4 text-sm">
                    <p className="min-w-0 truncate">
                      <Link href={`/applications/${entry.applicationId}`} className="font-medium hover:underline">
                        {entry.company}
                      </Link>{" "}
                      <span className="text-muted-foreground">→ {STATUS_LABELS[entry.status]}</span>
                    </p>
                    <span className="shrink-0 text-muted-foreground">
                      {formatDateTime(entry.changedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
    </main>
  );
}
