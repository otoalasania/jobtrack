"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { insertApplicationsSkippingDuplicates } from "@/lib/data/applications";
import { applicationSchema } from "@/lib/validations/application";
import { MAX_IMPORT_CHUNK, type ImportTarget } from "@/lib/import/columns";
import { isAutofillConfigured } from "@/lib/ai/extract-application";
import { suggestColumnMapping } from "@/lib/ai/map-columns";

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

// Only headers and a few example rows are sent, never the whole sheet.
const mappingInputSchema = z.object({
  headers: z.array(z.string().max(200)).min(1).max(60),
  samples: z.array(z.array(z.string().max(300)).max(60)).max(3),
});

export type MappingResult = { targets?: ImportTarget[]; error?: string };

export async function suggestImportMapping(input: unknown): Promise<MappingResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "You must be signed in." };
  if (!isAutofillConfigured()) return { error: "AI isn't set up on this server." };

  const parsed = mappingInputSchema.safeParse(input);
  if (!parsed.success) return { error: "That sheet is too big for AI matching." };

  try {
    return { targets: await suggestColumnMapping(parsed.data.headers, parsed.data.samples) };
  } catch (error) {
    console.error("suggestImportMapping failed", error);
    return { error: "AI couldn't match the columns." };
  }
}
