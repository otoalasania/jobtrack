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
import { TitleBar } from "@/components/ui/title-bar";
import { followUpState } from "@/lib/follow-up";
import { FollowUpChip } from "../applications/follow-up-chip";
import { BarRow, FunnelChart, WeeklyChart } from "./charts";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const today = await userToday();
  const data = await getDashboardData(session.user.id, today);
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
    <main className="mx-auto w-full max-w-7xl p-3 pb-8 sm:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Hi {firstName}</h1>
        <Link href="/applications?new=1" className={buttonVariants()}>
          <PlusIcon /> Add application
        </Link>
      </div>

      {data.total === 0 ? (
        <div className="border bg-card px-4 py-12 text-center text-card-foreground shadow-window">
          <p className="font-heading text-xl font-bold">Nothing tracked yet</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Add your first application and your stats will show up here.
          </p>
          <Link href="/applications?new=1" className={`${buttonVariants()} mt-4`}>
            <PlusIcon /> Add your first application
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="min-w-0 border bg-card p-4 break-words text-card-foreground shadow-button">
                <p className="text-sm font-semibold">{stat.label}</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums">{stat.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <WeeklyChart weeks={data.weeks} />
            <section className="border bg-card text-card-foreground shadow-window">
              <TitleBar>
                <h2>Upcoming follow-ups</h2>
              </TitleBar>
              <div className="p-4 sm:p-5">
                {data.followUps.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No follow-ups planned. Add a follow-up date to an application to see it here.
                  </p>
                ) : (
                  <ul className="grid gap-3">
                    {data.followUps.map((item) => (
                      <li key={item.id} className="flex items-center justify-between gap-4 text-sm">
                        <Link href={`/applications?edit=${item.id}`} className="group min-w-0 touch:min-h-11">
                          <p className="truncate font-semibold text-link underline underline-offset-4 group-hover:no-underline">{item.company}</p>
                          <p className="truncate text-muted-foreground">{item.role}</p>
                        </Link>
                        <span className="shrink-0">
                          <FollowUpChip soon={followUpState(item.followUpAt, today) === "soon"} className="w-34">
                            {formatDate(item.followUpAt)}
                          </FollowUpChip>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <section className="border bg-card text-card-foreground shadow-window">
              <TitleBar>
                <h2>By status</h2>
              </TitleBar>
              <div className="p-4 sm:p-5">
                <ul className="grid gap-3">
                  {APPLICATION_STATUSES.map((status) => {
                    const value = data.byStatus[status];
                    return (
                      <BarRow
                        key={status}
                        label={
                          <Link
                            href={`/applications?status=${status}`}
                            className="items-center text-link underline underline-offset-4 hover:no-underline touch:flex touch:min-h-11"
                          >
                            {STATUS_LABELS[status]}
                          </Link>
                        }
                        color={STATUS_COLORS[status].dot}
                        percent={data.total ? (value / data.total) * 100 : 0}
                        empty={value === 0}
                      >
                        {value}
                      </BarRow>
                    );
                  })}
                </ul>
              </div>
            </section>
            <FunnelChart funnel={data.funnel} />
          </div>

          <section className="border bg-card text-card-foreground shadow-window">
            <TitleBar>
              <h2>Recent activity</h2>
            </TitleBar>
            <div className="p-4 sm:p-5">
              <ul className="grid gap-3">
                {data.recentActivity.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex flex-col gap-0.5 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                  >
                    <p className="min-w-0 truncate">
                      <Link href={`/applications?edit=${entry.applicationId}`} className="items-center font-semibold text-link underline underline-offset-4 hover:no-underline touch:inline-flex touch:min-h-11">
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
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
