import { and, count, desc, eq, ilike, inArray, or, sql, type AnyColumn, type SQL } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { applications, statusHistory } from "@/db/schema";
import {
  DEFAULT_DIRECTION,
  type ApplicationFilters,
  type SortColumn,
} from "@/lib/validations/application-filters";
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
      note: statusHistory.note,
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

// One search box looks through everything you'd remember about a job.
const searchColumns = [
  applications.company,
  applications.role,
  applications.location,
  applications.source,
  applications.notes,
];

function searchCondition(query: string) {
  const pattern = `%${escapeLike(query)}%`;
  return or(...searchColumns.map((column) => ilike(column, pattern)));
}

const sortColumns: Record<SortColumn, AnyColumn> = {
  updated: applications.updatedAt,
  company: applications.company,
  role: applications.role,
  // A Postgres enum sorts in the order it was declared: saved → applied → … → rejected.
  status: applications.status,
  source: applications.source,
  applied: applications.appliedAt,
  followUp: applications.followUpAt,
};

function orderFor(filters: ApplicationFilters): SQL[] {
  const column = sortColumns[filters.sort];
  const direction = filters.dir ?? DEFAULT_DIRECTION[filters.sort];
  const isText = filters.sort === "company" || filters.sort === "role" || filters.sort === "source";
  // Sort text without caring about case, and keep empty values at the bottom either way.
  const value = isText ? sql`lower(${column})` : sql`${column}`;
  const primary = direction === "asc" ? sql`${value} asc nulls last` : sql`${value} desc nulls last`;

  // Ties (same day, or no date yet) fall back to the newest added first.
  return [primary, sql`${applications.appliedAt} desc nulls last`, desc(applications.createdAt), desc(applications.id)];
}

export async function listApplications(userId: string, filters: ApplicationFilters) {
  const conditions: (SQL | undefined)[] = [eq(applications.userId, userId)];

  if (filters.status) {
    conditions.push(eq(applications.status, filters.status));
  }
  if (filters.q) {
    conditions.push(searchCondition(filters.q));
  }

  const where = and(...conditions);

  const [rows, [{ total }]] = await Promise.all([
    db
      // Full rows on purpose: the edit panel opens straight from this data.
      .select()
      .from(applications)
      .where(where)
      .orderBy(...orderFor(filters))
      .limit(filters.size)
      .offset((filters.page - 1) * filters.size),
    db.select({ total: count() }).from(applications).where(where),
  ]);

  return { rows, total, pageCount: Math.max(1, Math.ceil(total / filters.size)) };
}

// The board shows every application at once, so it has a much higher cap than a table page.
export const BOARD_LIMIT = 500;

export async function listBoardApplications(userId: string, query?: string) {
  const conditions: (SQL | undefined)[] = [eq(applications.userId, userId)];
  if (query) {
    conditions.push(searchCondition(query));
  }

  return db
    .select()
    .from(applications)
    .where(and(...conditions))
    .orderBy(sql`${applications.appliedAt} desc nulls last`, desc(applications.createdAt))
    .limit(BOARD_LIMIT);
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

// Dates are stored as midnight UTC, like the date picker in the form saves them.
function todayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export async function updateOwnedApplicationStatus(
  id: string,
  userId: string,
  status: ApplicationStatus,
) {
  const owned = and(eq(applications.id, id), eq(applications.userId, userId));

  const [current] = await db
    .select({ status: applications.status, appliedAt: applications.appliedAt })
    .from(applications)
    .where(owned)
    .limit(1);
  if (!current) return false;
  if (current.status === status) return true;

  // Moving a saved job to "Applied" means you sent it today, same as in the form.
  const appliedAt = status === "applied" && !current.appliedAt ? todayUtc() : undefined;

  await db.batch([
    db.update(applications).set({ status, appliedAt }).where(owned),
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

// Bulk actions from the table. Ids that aren't this user's simply match nothing.
export async function updateOwnedApplicationsStatus(
  ids: string[],
  userId: string,
  status: ApplicationStatus,
) {
  const owned = and(inArray(applications.id, ids), eq(applications.userId, userId));

  // Only rows whose status actually changes get a history entry.
  const changing = await db
    .select({ id: applications.id })
    .from(applications)
    .where(and(owned, sql`${applications.status} <> ${status}`));
  if (changing.length === 0) return 0;

  const changingIds = changing.map((row) => row.id);
  await db.batch([
    db
      .update(applications)
      .set({
        status,
        // Same rule as a single status change: jobs moved to "Applied" without a date get today.
        ...(status === "applied" && { appliedAt: sql`coalesce(${applications.appliedAt}, ${todayUtc().toISOString()}::timestamp)` }),
      })
      .where(and(inArray(applications.id, changingIds), eq(applications.userId, userId))),
    db.insert(statusHistory).values(changingIds.map((applicationId) => ({ applicationId, status }))),
  ]);
  return changingIds.length;
}

export async function deleteOwnedApplications(ids: string[], userId: string) {
  const deleted = await db
    .delete(applications)
    .where(and(inArray(applications.id, ids), eq(applications.userId, userId)))
    .returning({ id: applications.id });
  return deleted.length;
}

// Everything one user has, for the "download your data" button in settings.
export async function exportUserData(userId: string) {
  const [rows, history] = await Promise.all([
    db
      .select()
      .from(applications)
      .where(eq(applications.userId, userId))
      .orderBy(sql`${applications.appliedAt} desc nulls last`, desc(applications.createdAt)),
    db
      .select({
        applicationId: statusHistory.applicationId,
        status: statusHistory.status,
        changedAt: statusHistory.changedAt,
        note: statusHistory.note,
      })
      .from(statusHistory)
      .innerJoin(applications, eq(statusHistory.applicationId, applications.id))
      .where(eq(applications.userId, userId))
      .orderBy(statusHistory.changedAt),
  ]);

  return { rows, history };
}

// A history entry belongs to an application, which belongs to a user, so ownership
// is checked through the application. Postgres has no JOIN in UPDATE, hence the subquery.
export async function updateOwnedHistoryNote(entryId: string, userId: string, note: string | null) {
  const updated = await db
    .update(statusHistory)
    .set({ note })
    .where(
      and(
        eq(statusHistory.id, entryId),
        inArray(
          statusHistory.applicationId,
          db.select({ id: applications.id }).from(applications).where(eq(applications.userId, userId)),
        ),
      ),
    )
    .returning({ id: statusHistory.id });

  return updated.length > 0;
}
