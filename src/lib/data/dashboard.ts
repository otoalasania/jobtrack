import { and, asc, count, desc, eq, gte, isNotNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { applications, statusHistory } from "@/db/schema";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/application-status";

function startOfToday() {
  const today = new Date();
  // Follow-up dates are stored as UTC midnight, so compare against UTC midnight too.
  return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
}

export const CHART_WEEKS = 12;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

// Monday 00:00 UTC of the week `date` is in, the same as Postgres' date_trunc('week').
function startOfWeek(date: Date) {
  const day = (date.getUTCDay() + 6) % 7;
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() - day);
}

// Did the application ever reach one of these statuses? Checks the history, so an
// interview that later turned into a rejection still counts as an interview.
function everReached(statuses: string[]) {
  const list = sql.join(statuses.map((status) => sql`${status}`), sql`, `);
  return sql`(${applications.status} in (${list}) or exists (
    select 1 from ${statusHistory}
    where ${statusHistory.applicationId} = ${applications.id} and ${statusHistory.status} in (${list})
  ))`;
}

export async function getDashboardData(userId: string) {
  const owned = eq(applications.userId, userId);

  const firstWeek = new Date(startOfWeek(new Date()) - (CHART_WEEKS - 1) * WEEK_MS);

  const [statusRows, followUps, recentActivity, weekRows, [funnel]] = await Promise.all([
    db
      .select({ status: applications.status, count: count() })
      .from(applications)
      .where(owned)
      .groupBy(applications.status),

    db
      .select({
        id: applications.id,
        company: applications.company,
        role: applications.role,
        followUpAt: applications.followUpAt,
      })
      .from(applications)
      .where(and(owned, isNotNull(applications.followUpAt), gte(applications.followUpAt, startOfToday())))
      .orderBy(asc(applications.followUpAt))
      .limit(5),

    db
      .select({
        id: statusHistory.id,
        applicationId: applications.id,
        company: applications.company,
        status: statusHistory.status,
        changedAt: statusHistory.changedAt,
      })
      .from(statusHistory)
      .innerJoin(applications, eq(statusHistory.applicationId, applications.id))
      .where(owned)
      .orderBy(desc(statusHistory.changedAt))
      .limit(6),

    db
      .select({
        // As a plain date string, so the server's own timezone can't shift it.
        week: sql<string>`to_char(date_trunc('week', ${applications.appliedAt}), 'YYYY-MM-DD')`.mapWith(
          (value: string) => new Date(`${value}T00:00:00Z`),
        ),
        count: count(),
      })
      .from(applications)
      .where(and(owned, gte(applications.appliedAt, firstWeek)))
      .groupBy(sql`1`),

    db
      .select({
        interview: sql<number>`count(*) filter (where ${everReached(["interview", "offer"])})`.mapWith(Number),
        offer: sql<number>`count(*) filter (where ${everReached(["offer"])})`.mapWith(Number),
      })
      .from(applications)
      .where(owned),
  ]);

  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0])) as Record<
    ApplicationStatus,
    number
  >;
  for (const row of statusRows) byStatus[row.status] = row.count;

  const total = statusRows.reduce((sum, row) => sum + row.count, 0);
  // Everything past "saved" was actually sent out.
  const sent = total - byStatus.saved;

  // One bar per week, including the empty ones, oldest first.
  const perWeek = new Map(weekRows.map((row) => [startOfWeek(row.week), row.count]));
  const weeks = Array.from({ length: CHART_WEEKS }, (_, index) => {
    const start = firstWeek.getTime() + index * WEEK_MS;
    return { start: new Date(start), count: perWeek.get(start) ?? 0 };
  });

  return {
    total,
    byStatus,
    sent,
    responseRate: sent > 0 ? Math.round((funnel.interview / sent) * 100) : null,
    funnel: { sent, interview: funnel.interview, offer: funnel.offer },
    weeks,
    followUps,
    recentActivity,
  };
}
