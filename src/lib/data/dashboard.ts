import { and, asc, count, desc, eq, gte, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { applications, statusHistory } from "@/db/schema";
import { APPLICATION_STATUSES, type ApplicationStatus } from "@/lib/application-status";

function startOfToday() {
  const today = new Date();
  // Follow-up dates are stored as UTC midnight, so compare against UTC midnight too.
  return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
}

export async function getDashboardData(userId: string) {
  const owned = eq(applications.userId, userId);

  const [statusRows, followUps, recentActivity] = await Promise.all([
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
  ]);

  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0])) as Record<
    ApplicationStatus,
    number
  >;
  for (const row of statusRows) byStatus[row.status] = row.count;

  const total = statusRows.reduce((sum, row) => sum + row.count, 0);
  // Everything past "saved" was actually sent out.
  const sent = total - byStatus.saved;
  const responded = byStatus.interview + byStatus.offer;

  return {
    total,
    byStatus,
    sent,
    responseRate: sent > 0 ? Math.round((responded / sent) * 100) : null,
    followUps,
    recentActivity,
  };
}
