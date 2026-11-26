import { and, like, lt } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/auth-schema";
import { applications, statusHistory } from "@/db/schema";
import { buildDemoApplications, DEMO_EMAIL_DOMAIN } from "@/lib/demo-data";

const DEMO_LIFETIME_MS = 24 * 60 * 60 * 1000;

export async function seedDemoAccount(userId: string) {
  const rows = buildDemoApplications().map((row) => ({ ...row, id: crypto.randomUUID() }));

  // One transaction: the demo either gets all its data or none.
  await db.batch([
    db.insert(applications).values(rows.map((row) => ({ ...row.application, id: row.id, userId }))),
    db.insert(statusHistory).values(
      rows.flatMap((row) => row.history.map((entry) => ({ ...entry, applicationId: row.id }))),
    ),
  ]);
}

// Deleting the user cascades to sessions, accounts, applications and history.
export async function deleteOldDemoUsers() {
  await db
    .delete(user)
    .where(
      and(
        like(user.email, `%@${DEMO_EMAIL_DOMAIN}`),
        lt(user.createdAt, new Date(Date.now() - DEMO_LIFETIME_MS)),
      ),
    );
}
