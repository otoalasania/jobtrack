"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { APPLICATION_STATUSES } from "@/lib/application-status";
import {
  deleteOwnedApplication,
  insertApplication,
  isValidId,
  updateOwnedApplication,
  updateOwnedApplicationStatus,
  updateOwnedApplicationsStatus,
  deleteOwnedApplications,
  updateOwnedHistoryNote,
} from "@/lib/data/applications";
import { applicationSchema } from "@/lib/validations/application";
import { userToday } from "@/lib/user-today";

export type ApplicationActionResult = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
};

const NOT_SIGNED_IN = { error: "You must be signed in." };
// Same message for "doesn't exist" and "not yours", so we never confirm someone else's data.
const NOT_FOUND = { error: "This application doesn't exist anymore." };

async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

function revalidateApplications() {
  revalidatePath("/applications");
  revalidatePath("/dashboard");
}

// Input is `unknown` on purpose: anyone can call a Server Action with any payload,
// so we never trust the shape the client claims to send.
export async function createApplication(input: unknown): Promise<ApplicationActionResult> {
  // Server Actions are public POST endpoints, so auth is checked here, not only in the proxy.
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  // Re-validate on the server: client-side checks can be skipped or bypassed.
  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  try {
    // Owner comes from the session, never the form, so nobody can create rows for another user.
    await insertApplication(session.user.id, parsed.data);
  } catch (error) {
    console.error("createApplication failed", error);
    return { error: "Could not save the application. Please try again." };
  }

  revalidateApplications();
  return { ok: true };
}

// `id` comes from .bind() in the edit panel, but a caller can still send anything, so it's unknown too.
export async function updateApplication(
  id: unknown,
  input: unknown,
): Promise<ApplicationActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  // A malformed id would make Postgres throw on the uuid column.
  if (!isValidId(id)) return NOT_FOUND;

  const parsed = applicationSchema.safeParse(input);
  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  try {
    const found = await updateOwnedApplication(id, session.user.id, parsed.data);
    if (!found) return NOT_FOUND;
  } catch (error) {
    console.error("updateApplication failed", error);
    return { error: "Could not save your changes. Please try again." };
  }

  revalidateApplications();
  return { ok: true };
}

const statusSchema = z.enum(APPLICATION_STATUSES);

export async function updateApplicationStatus(
  id: unknown,
  status: unknown,
): Promise<ApplicationActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  if (!isValidId(id)) return NOT_FOUND;

  const parsed = statusSchema.safeParse(status);
  if (!parsed.success) return { error: "Unknown status." };

  try {
    const found = await updateOwnedApplicationStatus(id, session.user.id, parsed.data, await userToday());
    if (!found) return NOT_FOUND;
  } catch (error) {
    console.error("updateApplicationStatus failed", error);
    return { error: "Could not change the status. Please try again." };
  }

  revalidateApplications();
  return { ok: true };
}

export async function deleteApplication(id: unknown): Promise<ApplicationActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  if (!isValidId(id)) return NOT_FOUND;

  try {
    const deleted = await deleteOwnedApplication(id, session.user.id);
    if (!deleted) return NOT_FOUND;
  } catch (error) {
    console.error("deleteApplication failed", error);
    return { error: "Could not delete the application. Please try again." };
  }

  revalidateApplications();
  return { ok: true };
}

// The table shows at most 100 rows, so that's the most you can select at once.
const idsSchema = z.array(z.uuid()).min(1).max(100);

export type BulkActionResult = { count?: number; error?: string };

export async function bulkUpdateStatus(ids: unknown, status: unknown): Promise<BulkActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  const parsedIds = idsSchema.safeParse(ids);
  const parsedStatus = statusSchema.safeParse(status);
  if (!parsedIds.success || !parsedStatus.success) return { error: "Invalid selection." };

  try {
    const count = await updateOwnedApplicationsStatus(
      parsedIds.data,
      session.user.id,
      parsedStatus.data,
      await userToday(),
    );
    revalidateApplications();
    return { count };
  } catch (error) {
    console.error("bulkUpdateStatus failed", error);
    return { error: "Could not change the status. Please try again." };
  }
}

export async function bulkDelete(ids: unknown): Promise<BulkActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  const parsed = idsSchema.safeParse(ids);
  if (!parsed.success) return { error: "Invalid selection." };

  try {
    const count = await deleteOwnedApplications(parsed.data, session.user.id);
    revalidateApplications();
    return { count };
  } catch (error) {
    console.error("bulkDelete failed", error);
    return { error: "Could not delete the applications. Please try again." };
  }
}

const historyNoteSchema = z.object({
  entryId: z.uuid(),
  // An emptied note is removed rather than saved as "".
  note: z
    .string()
    .trim()
    .max(2000, "Keep the note under 2000 characters")
    .transform((value) => value || null),
});

export async function updateHistoryNote(input: unknown): Promise<ApplicationActionResult> {
  const session = await getSession();
  if (!session) return NOT_SIGNED_IN;

  const parsed = historyNoteSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  try {
    const found = await updateOwnedHistoryNote(parsed.data.entryId, session.user.id, parsed.data.note);
    if (!found) return NOT_FOUND;
  } catch (error) {
    console.error("updateHistoryNote failed", error);
    return { error: "Could not save the note. Please try again." };
  }

  return { ok: true };
}
