import type { NextRequest } from "next/server";
import { applicationSchema } from "@/lib/validations/application";
import { parseApplicationFilters } from "@/lib/validations/application-filters";
import { getOwnedApplication, insertApplication, listApplications } from "@/lib/data/applications";
import {
  getApiSession,
  jsonError,
  readJson,
  revalidateApplicationPages,
  validationError,
} from "@/lib/api";

// GET /api/applications?q=&status=&page=
export async function GET(request: NextRequest) {
  const session = await getApiSession(request);
  if (!session) return jsonError(401, "Unauthorized");

  const filters = parseApplicationFilters(Object.fromEntries(request.nextUrl.searchParams));
  const { rows, total, pageCount } = await listApplications(session.user.id, filters);

  return Response.json({ data: rows, page: filters.page, pageCount, total });
}

// POST /api/applications
export async function POST(request: NextRequest) {
  const session = await getApiSession(request);
  if (!session) return jsonError(401, "Unauthorized");

  const json = await readJson(request);
  if (!json.ok) return jsonError(400, "Body must be valid JSON");

  const parsed = applicationSchema.safeParse(json.body);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const id = await insertApplication(session.user.id, parsed.data);
    revalidateApplicationPages();
    const application = await getOwnedApplication(id, session.user.id);
    return Response.json({ data: application }, { status: 201 });
  } catch (error) {
    console.error("POST /api/applications failed", error);
    return jsonError(500, "Could not create the application");
  }
}
