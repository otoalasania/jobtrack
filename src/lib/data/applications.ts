import { and, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { applications, statusHistory } from "@/db/schema";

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
