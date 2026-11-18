"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { applications, statusHistory } from "@/db/schema";
import { auth } from "@/lib/auth";
import { applicationSchema } from "@/lib/validations/application";

export type CreateApplicationResult = {
  error?: string;
  fieldErrors?: Partial<Record<string, string[]>>;
};

// Input is `unknown` on purpose: anyone can call a Server Action with any payload,
// so we never trust the shape the client claims to send.
export async function createApplication(
  input: unknown,
): Promise<CreateApplicationResult> {
  // Server Actions are public POST endpoints, so auth is checked here, not only in the proxy.
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return { error: "You must be signed in." };
  }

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
      db.insert(applications).values({ ...parsed.data, id, userId }),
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
