import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";

export function jsonError(status: number, error: string, extra?: Record<string, unknown>) {
  return Response.json({ error, ...extra }, { status });
}

export function validationError(error: z.ZodError) {
  return jsonError(422, "Validation failed", {
    fieldErrors: z.flattenError(error).fieldErrors,
  });
}

export async function getApiSession(request: Request) {
  return auth.api.getSession({ headers: request.headers });
}

// A body that isn't JSON should be a 400, not a crash.
export async function readJson(request: Request): Promise<{ ok: true; body: unknown } | { ok: false }> {
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return { ok: false };
  }
}

// Keep the pages in sync with changes made through the API.
export function revalidateApplicationPages(id?: string) {
  revalidatePath("/applications");
  revalidatePath("/dashboard");
  if (id) revalidatePath(`/applications/${id}`);
}
