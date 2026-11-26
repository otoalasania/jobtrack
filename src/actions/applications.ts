"use server";

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { applications, statusHistory } from "@/db/schema";
import { auth } from "@/lib/auth";
import { isValidId } from "@/lib/data/applications";
import { applicationSchema, type ApplicationInput } from "@/lib/validations/application";

export type ApplicationActionResult = {
  error?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
};

async function getSession() {
  return auth.api.getSession({ headers: await headers() });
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
    notes: data.notes ?? null,
    appliedAt: data.appliedAt ?? null,
    followUpAt: data.followUpAt ?? null,
  };
}

// Input is `unknown` on purpose: anyone can call a Server Action with any payload,
// so we never trust the shape the client claims to send.
export async function createApplication(input: unknown): Promise<ApplicationActionResult> {
  // Server Actions are public POST endpoints, so auth is checked here, not only in the proxy.
  const session = await getSession();
  if (!session) return { error: "You must be signed in." };

  // Re-validate on the server: client-side checks can be skipped or bypassed.
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  // Owner comes from the session, never the form, so nobody can create rows for another user.
  const userId = session.user.id;

  // We create the id ourselves so the history row can reference it in the same batch,
  // without waiting for the first insert to return.
  const id = crypto.randomUUID();

  try {
    // db.batch runs both inserts in one transaction: both rows are saved or neither is.
    await db.batch([
      db.insert(applications).values({ ...toDbValues(parsed.data), id, userId }),
      db.insert(statusHistory).values({ applicationId: id, status: parsed.data.status }),
    ]);
  } catch (error) {
    console.error("createApplication failed", error);
    return { error: "Could not save the application. Please try again." };
  }

  // Clear the cached list so the new row shows up right away.
  revalidatePath("/applications");
  // redirect() throws, so it must stay outside the try/catch or the catch would swallow it.
  redirect("/applications");
}

// `id` comes from .bind() on the edit page, but a caller can still send anything, so it's unknown too.
export async function updateApplication(
  id: unknown,
  input: unknown,
): Promise<ApplicationActionResult> {
  const session = await getSession();
  if (!session) return { error: "You must be signed in." };

  // A malformed id would make Postgres throw on the uuid column; treat it as "not found" instead.
  if (!isValidId(id)) notFound();

  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  // Ownership lives in the WHERE: another user's id simply matches no row.
  const owned = and(eq(applications.id, id), eq(applications.userId, session.user.id));

  // We need the current status to decide whether this edit belongs in the history.
  const [current] = await db
    .select({ status: applications.status })
    .from(applications)
    .where(owned)
    .limit(1);

  // 404, not 403: we don't confirm that someone else's application exists.
  if (!current) notFound();

  const update = db.update(applications).set(toDbValues(parsed.data)).where(owned);

  try {
    if (current.status !== parsed.data.status) {
      // Same transaction, so the history can never disagree with the application's status.
      await db.batch([
        update,
        db.insert(statusHistory).values({ applicationId: id, status: parsed.data.status }),
      ]);
    } else {
      await update;
    }
  } catch (error) {
    console.error("updateApplication failed", error);
    return { error: "Could not save your changes. Please try again." };
  }

  revalidatePath("/applications");
  revalidatePath(`/applications/${id}`);
  redirect(`/applications/${id}`);
}

export async function deleteApplication(id: unknown): Promise<ApplicationActionResult> {
  const session = await getSession();
  if (!session) return { error: "You must be signed in." };

  if (!isValidId(id)) notFound();

  let deleted: { id: string }[];
  try {
    // Ownership in the WHERE, and status_history rows go with it via ON DELETE CASCADE.
    deleted = await db
      .delete(applications)
      .where(and(eq(applications.id, id), eq(applications.userId, session.user.id)))
      .returning({ id: applications.id });
  } catch (error) {
    console.error("deleteApplication failed", error);
    return { error: "Could not delete the application. Please try again." };
  }

  // Nothing deleted means it isn't ours (or doesn't exist), and we don't say which.
  if (deleted.length === 0) notFound();

  revalidatePath("/applications");
  redirect("/applications");
}
