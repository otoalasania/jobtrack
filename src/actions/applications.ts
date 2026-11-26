"use server";

import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import {
  deleteOwnedApplication,
  insertApplication,
  isValidId,
  updateOwnedApplication,
} from "@/lib/data/applications";
import { applicationSchema } from "@/lib/validations/application";

export type ApplicationActionResult = {
  error?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
};

async function getSession() {
  return auth.api.getSession({ headers: await headers() });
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

  let id: string;
  try {
    // Owner comes from the session, never the form, so nobody can create rows for another user.
    id = await insertApplication(session.user.id, parsed.data);
  } catch (error) {
    console.error("createApplication failed", error);
    return { error: "Could not save the application. Please try again." };
  }

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  // redirect() throws, so it must stay outside the try/catch or the catch would swallow it.
  redirect(`/applications/${id}`);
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

  let found: boolean;
  try {
    found = await updateOwnedApplication(id, session.user.id, parsed.data);
  } catch (error) {
    console.error("updateApplication failed", error);
    return { error: "Could not save your changes. Please try again." };
  }

  // 404, not 403: we don't confirm that someone else's application exists.
  if (!found) notFound();

  revalidatePath("/applications");
  revalidatePath(`/applications/${id}`);
  revalidatePath("/dashboard");
  redirect(`/applications/${id}`);
}

export async function deleteApplication(id: unknown): Promise<ApplicationActionResult> {
  const session = await getSession();
  if (!session) return { error: "You must be signed in." };

  if (!isValidId(id)) notFound();

  let deleted: boolean;
  try {
    deleted = await deleteOwnedApplication(id, session.user.id);
  } catch (error) {
    console.error("deleteApplication failed", error);
    return { error: "Could not delete the application. Please try again." };
  }

  // Nothing deleted means it isn't ours (or doesn't exist), and we don't say which.
  if (!deleted) notFound();

  revalidatePath("/applications");
  revalidatePath("/dashboard");
  redirect("/applications");
}
