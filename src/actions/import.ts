"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { insertApplicationsSkippingDuplicates } from "@/lib/data/applications";
import { applicationSchema } from "@/lib/validations/application";
import { MAX_IMPORT_CHUNK } from "@/lib/import/columns";

const chunkSchema = z.array(applicationSchema).min(1).max(MAX_IMPORT_CHUNK);

export type ImportResult = { imported?: number; skipped?: number; error?: string };

export async function importApplications(rows: unknown): Promise<ImportResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "You must be signed in." };

  // The preview already validated these, but the server never trusts the client.
  const parsed = chunkSchema.safeParse(rows);
  if (!parsed.success) return { error: "Some rows are invalid. Check the preview and try again." };

  try {
    const result = await insertApplicationsSkippingDuplicates(session.user.id, parsed.data);
    revalidatePath("/applications");
    revalidatePath("/dashboard");
    return result;
  } catch (error) {
    console.error("importApplications failed", error);
    return { error: "Could not import the applications. Please try again." };
  }
}
