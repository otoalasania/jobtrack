import type { NextRequest } from "next/server";
import { exportUserData } from "@/lib/data/applications";
import { applicationsToCsv, exportFileName } from "@/lib/export";
import { getApiSession, jsonError } from "@/lib/api";

// GET /api/export?format=csv|json — downloads all of your applications.
// CSV opens in Excel and goes back in through Import; JSON also keeps the status history.
export async function GET(request: NextRequest) {
  const session = await getApiSession(request);
  if (!session) return jsonError(401, "Unauthorized");

  const format = request.nextUrl.searchParams.get("format") === "json" ? "json" : "csv";
  const { rows, history } = await exportUserData(session.user.id);

  if (format === "csv") {
    return new Response(applicationsToCsv(rows), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${exportFileName("csv")}"`,
      },
    });
  }

  const historyByApplication = new Map<string, typeof history>();
  for (const entry of history) {
    historyByApplication.set(entry.applicationId, [...(historyByApplication.get(entry.applicationId) ?? []), entry]);
  }
  const body = {
    exportedAt: new Date().toISOString(),
    user: { name: session.user.name, email: session.user.email },
    applications: rows.map((row) => ({
      ...row,
      // Internal ids mean nothing outside the app; undefined drops out of the JSON.
      userId: undefined,
      history: (historyByApplication.get(row.id) ?? []).map((entry) => ({
        status: entry.status,
        changedAt: entry.changedAt,
        note: entry.note,
      })),
    })),
  };

  return new Response(JSON.stringify(body, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${exportFileName("json")}"`,
    },
  });
}
