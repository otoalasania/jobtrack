import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDashboardData } from "@/lib/data/dashboard";
import { userToday } from "@/lib/user-today";
import { APPLICATION_STATUSES, STATUS_COLORS, STATUS_LABELS } from "@/lib/application-status";
import { formatDate, formatDateTime } from "@/lib/format";
import { StatusDot } from "@/components/status-badge";
import { buttonVariants } from "@/components/ui/button";
import { FunnelChart, WeeklyChart } from "./charts";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const data = await getDashboardData(session.user.id, await userToday());
  const firstName = session.user.name.split(" ")[0];

  const stats = [
    { label: "Tracked", value: data.total, hint: "All jobs on your list" },
    { label: "Applied", value: data.sent, hint: "Jobs you sent an application to" },
    { label: "Interviews", value: data.byStatus.interview, hint: "Currently interviewing" },
    {
      label: "Response rate",
      value: data.responseRate === null ? "—" : `${data.responseRate}%`,
      hint: "Applications that led to an interview or offer",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Hi {firstName} 👋</h1>
        <Link href="/applications?new=1" className={buttonVariants()}>
          <PlusIcon /> Add application
        </Link>
      </div>

      {data.total === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <p className="font-medium">Nothing tracked yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first application and your stats will show up here.
          </p>
          <Link href="/applications?new=1" className={`${buttonVariants()} mt-4`}>
            <PlusIcon /> Add your first application
          </Link>
        </div>
      ) : (
        // grid-cols-1 lets the column shrink below the chart's width on small phones.
        <div className="grid grid-cols-1 gap-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="min-w-0 rounded-xl border p-4 break-words">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{stat.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <WeeklyChart weeks={data.weeks} />
            <FunnelChart funnel={data.funnel} />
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
                          className={`block h-full rounded-full ${STATUS_COLORS[status].dot}`}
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

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <section className="rounded-xl border p-5">
              <h2 className="mb-4 font-semibold">Upcoming follow-ups</h2>
              {data.followUps.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No follow-ups planned. Add a follow-up date to an application to see it here.
                </p>
              ) : (
                <ul className="grid gap-3">
                  {data.followUps.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-4 text-sm">
                      <Link href={`/applications?edit=${item.id}`} className="min-w-0 hover:underline">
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
                  // On a phone the date goes under the line instead of squeezing it.
                  <li
                    key={entry.id}
                    className="flex flex-col gap-0.5 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <p className="min-w-0 truncate">
                      <Link href={`/applications?edit=${entry.applicationId}`} className="font-medium hover:underline">
                        {entry.company}
                      </Link>{" "}
                      <span className="text-muted-foreground">moved to</span>{" "}
                      <span className="inline-flex items-center gap-1.5">
                        <StatusDot status={entry.status} />
                        {STATUS_LABELS[entry.status]}
                      </span>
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
