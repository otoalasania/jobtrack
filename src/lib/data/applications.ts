import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { applications, statusHistory } from "@/db/schema";
import { PAGE_SIZE, type ApplicationFilters } from "@/lib/validations/application-filters";

export function isValidId(id: unknown): id is string {
  return z.uuid().safeParse(id).success;
}

export async function getOwnedApplication(id: string, userId: string) {
  if (!isValidId(id)) return null;

  const [row] = await db
    .select()
    .from(applications)
    .where(and(eq(applications.id, id), eq(applications.userId, userId)))
    .limit(1);

  return row ?? null;
}

export async function getStatusHistory(applicationId: string, userId: string) {
  return db
    .select({
      id: statusHistory.id,
      status: statusHistory.status,
      changedAt: statusHistory.changedAt,
    })
    .from(statusHistory)
    .innerJoin(applications, eq(statusHistory.applicationId, applications.id))
    .where(and(eq(statusHistory.applicationId, applicationId), eq(applications.userId, userId)))
    .orderBy(desc(statusHistory.changedAt));
}

// % and _ are wildcards in LIKE, so escape them to search for them literally.
function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, "\\$&");
}

export async function listApplications(userId: string, filters: ApplicationFilters) {
  const conditions: (SQL | undefined)[] = [eq(applications.userId, userId)];

  if (filters.status) {
    conditions.push(eq(applications.status, filters.status));
  }
  if (filters.q) {
    const pattern = `%${escapeLike(filters.q)}%`;
    conditions.push(or(ilike(applications.company, pattern), ilike(applications.role, pattern)));
  }

  const where = and(...conditions);

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: applications.id,
        company: applications.company,
        role: applications.role,
        status: applications.status,
        location: applications.location,
        updatedAt: applications.updatedAt,
      })
      .from(applications)
      .where(where)
      .orderBy(desc(applications.updatedAt), desc(applications.id))
      .limit(PAGE_SIZE)
      .offset((filters.page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(applications).where(where),
  ]);

  return { rows, total, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}
