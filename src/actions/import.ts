"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { insertApplicationsSkippingDuplicates } from "@/lib/data/applications";
import { applicationSchema } from "@/lib/validations/application";
import { CLEAN_BATCH_SIZE, MAX_IMPORT_CHUNK } from "@/lib/import/columns";
import { isAiConfigured } from "@/lib/ai/model";
import { cleanRows, type CleanedRow } from "@/lib/ai/clean-rows";
import { AiLimitError, requireUserAiLimit } from "@/lib/rate-limit";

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

// One batch of rows for the AI to clean. The client sends the sheet batch by batch.
const cleanInputSchema = z.object({
  headers: z.array(z.string().max(200)).min(1).max(60),
  rows: z
    .array(z.object({ row: z.number().int().min(1), cells: z.array(z.string().max(1000)).max(60) }))
    .min(1)
    .max(CLEAN_BATCH_SIZE),
});

export type CleanResult = { rows?: CleanedRow[]; error?: string; rateLimited?: boolean };

export async function cleanImportRows(input: unknown): Promise<CleanResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "You must be signed in." };
  if (!isAiConfigured()) return { error: "AI isn't set up on this server." };

  const parsed = cleanInputSchema.safeParse(input);
  if (!parsed.success) return { error: "That sheet is too big for AI cleaning." };

  try {
    await requireUserAiLimit("cleanImport", session.user);
    return { rows: await cleanRows(parsed.data.headers, parsed.data.rows) };
  } catch (error) {
    if (error instanceof AiLimitError) return { error: error.message, rateLimited: true };
    console.error("cleanImportRows failed", error);
    return { error: "AI couldn't read these rows." };
  }
}
