import type { NextRequest } from "next/server";
import { applicationSchema } from "@/lib/validations/application";
import {
  deleteOwnedApplication,
  getOwnedApplication,
  getStatusHistory,
  isValidId,
  updateOwnedApplication,
} from "@/lib/data/applications";
import {
  getApiSession,
  jsonError,
  readJson,
  revalidateApplicationPages,
  validationError,
} from "@/lib/api";

type Context = RouteContext<"/api/applications/[id]">;

// GET /api/applications/:id
export async function GET(request: NextRequest, ctx: Context) {
  const session = await getApiSession(request);
  if (!session) return jsonError(401, "Unauthorized");

  const { id } = await ctx.params;
  const application = await getOwnedApplication(id, session.user.id);
  if (!application) return jsonError(404, "Not found");

  const history = await getStatusHistory(id, session.user.id);
  return Response.json({ data: { ...application, history } });
}

// PUT /api/applications/:id — replaces the whole application, same shape as POST.
export async function PUT(request: NextRequest, ctx: Context) {
  const session = await getApiSession(request);
  if (!session) return jsonError(401, "Unauthorized");

  const { id } = await ctx.params;
  if (!isValidId(id)) return jsonError(404, "Not found");

  const json = await readJson(request);
  if (!json.ok) return jsonError(400, "Body must be valid JSON");

  const parsed = applicationSchema.safeParse(json.body);
  if (!parsed.success) return validationError(parsed.error);

  try {
    const found = await updateOwnedApplication(id, session.user.id, parsed.data);
    if (!found) return jsonError(404, "Not found");

    revalidateApplicationPages(id);
    const application = await getOwnedApplication(id, session.user.id);
    return Response.json({ data: application });
  } catch (error) {
    console.error("PUT /api/applications/:id failed", error);
    return jsonError(500, "Could not update the application");
  }
}

// DELETE /api/applications/:id
export async function DELETE(request: NextRequest, ctx: Context) {
  const session = await getApiSession(request);
  if (!session) return jsonError(401, "Unauthorized");

  const { id } = await ctx.params;
  if (!isValidId(id)) return jsonError(404, "Not found");

  try {
    const deleted = await deleteOwnedApplication(id, session.user.id);
    if (!deleted) return jsonError(404, "Not found");

    revalidateApplicationPages(id);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("DELETE /api/applications/:id failed", error);
    return jsonError(500, "Could not delete the application");
  }
}
