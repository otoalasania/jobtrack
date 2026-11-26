import { and, count, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { applications, statusHistory } from "@/db/schema";
import { PAGE_SIZE, type ApplicationFilters } from "@/lib/validations/application-filters";
import type { ApplicationInput } from "@/lib/validations/application";
import type { ApplicationStatus } from "@/lib/application-status";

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
      // Full rows on purpose: the edit panel opens straight from this data.
      .select()
      .from(applications)
      .where(where)
      // Imported rows share one updatedAt, so the applied date breaks the tie.
      .orderBy(desc(applications.updatedAt), sql`${applications.appliedAt} desc nulls last`, desc(applications.id))
      .limit(PAGE_SIZE)
      .offset((filters.page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(applications).where(where),
  ]);

  return { rows, total, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

// Cleared optional fields come back as undefined, but Drizzle skips undefined in an update.
// Turning them into null makes clearing a field actually clear it in the database.
function toDbValues(data: ApplicationInput) {
  return {
    company: data.company,
    role: data.role,
    status: data.status,
    url: data.url ?? null,
    salaryMin: data.salaryMin ?? null,
    salaryMax: data.salaryMax ?? null,
    location: data.location ?? null,
    source: data.source ?? null,
    notes: data.notes ?? null,
    appliedAt: data.appliedAt ?? null,
    followUpAt: data.followUpAt ?? null,
  };
}

export async function insertApplication(userId: string, data: ApplicationInput) {
  // Generate the id here so the history row can point at it in the same batch.
  const id = crypto.randomUUID();

  // db.batch runs both inserts in one transaction: both rows are saved or neither is.
  await db.batch([
    db.insert(applications).values({ ...toDbValues(data), id, userId }),
    db.insert(statusHistory).values({ applicationId: id, status: data.status }),
  ]);

  return id;
}

const duplicateKey = (company: string, role: string) =>
  `${company.trim().toLowerCase()}|${role.trim().toLowerCase()}`;

// Used by the import. Same company + role as an existing application counts as a duplicate,
// so importing the same sheet twice doesn't create everything twice.
export async function insertApplicationsSkippingDuplicates(userId: string, rows: ApplicationInput[]) {
  const existing = await db
    .select({ company: applications.company, role: applications.role })
    .from(applications)
    .where(eq(applications.userId, userId));

  const seen = new Set(existing.map((row) => duplicateKey(row.company, row.role)));
  const fresh = rows.filter((row) => {
    const key = duplicateKey(row.company, row.role);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  if (fresh.length > 0) {
    const withIds = fresh.map((row) => ({ ...toDbValues(row), id: crypto.randomUUID(), userId }));
    await db.batch([
      db.insert(applications).values(withIds),
      db.insert(statusHistory).values(withIds.map((row) => ({ applicationId: row.id, status: row.status }))),
    ]);
  }

  return { imported: fresh.length, skipped: rows.length - fresh.length };
}

// Returns false when the application doesn't exist or isn't this user's.
export async function updateOwnedApplication(id: string, userId: string, data: ApplicationInput) {
  const owned = and(eq(applications.id, id), eq(applications.userId, userId));

  const [current] = await db
    .select({ status: applications.status })
    .from(applications)
    .where(owned)
    .limit(1);
  if (!current) return false;

  const update = db.update(applications).set(toDbValues(data)).where(owned);

  if (current.status !== data.status) {
    // Same transaction, so the history can never disagree with the application's status.
    await db.batch([
      update,
      db.insert(statusHistory).values({ applicationId: id, status: data.status }),
    ]);
  } else {
    await update;
  }
  return true;
}

export async function updateOwnedApplicationStatus(
  id: string,
  userId: string,
  status: ApplicationStatus,
) {
  const owned = and(eq(applications.id, id), eq(applications.userId, userId));

  const [current] = await db
    .select({ status: applications.status })
    .from(applications)
    .where(owned)
    .limit(1);
  if (!current) return false;
  if (current.status === status) return true;

  await db.batch([
    db.update(applications).set({ status }).where(owned),
    db.insert(statusHistory).values({ applicationId: id, status }),
  ]);
  return true;
}

// status_history rows go with it via ON DELETE CASCADE.
export async function deleteOwnedApplication(id: string, userId: string) {
  const deleted = await db
    .delete(applications)
    .where(and(eq(applications.id, id), eq(applications.userId, userId)))
    .returning({ id: applications.id });

  return deleted.length > 0;
}
