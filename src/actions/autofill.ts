"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { extractApplication, type ExtractedApplication } from "@/lib/ai/extract-application";
import { isAiConfigured } from "@/lib/ai/model";
import { checkRateLimit } from "@/lib/rate-limit";

const postingSchema = z
  .string()
  .trim()
  .min(50, "Paste a bit more of the posting")
  .max(20_000, "That's too long, paste just the job description");

export type AutofillResult = { data?: ExtractedApplication; error?: string };

export async function autofillFromPosting(posting: unknown): Promise<AutofillResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "You must be signed in." };

  if (!isAiConfigured()) {
    return { error: "AI autofill isn't set up on this server." };
  }

  const parsed = postingSchema.safeParse(posting);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  // Every call costs money, so one account can't run it in a loop.
  if (!(await checkRateLimit("autofill", session.user.id))) {
    return { error: "You've used autofill a lot this hour. Try again later or fill it in by hand." };
  }

  try {
    return { data: await extractApplication(parsed.data) };
  } catch (error) {
    console.error("autofillFromPosting failed", error);
    return { error: "Couldn't read that posting. Try again or fill it in by hand." };
  }
}
