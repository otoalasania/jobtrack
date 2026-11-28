import Papa from "papaparse";
import type { Application } from "@/db/schema";
import { STATUS_LABELS } from "@/lib/application-status";
import { toDateInputValue } from "@/lib/format";

// The same columns for "export selected" in the table and "download everything" in settings,
// and they match what the importer understands, so a file can go back in.
export function applicationsToCsv(rows: Application[]) {
  const csv = Papa.unparse(
    rows.map((row) => ({
      Company: row.company,
      Role: row.role,
      Status: STATUS_LABELS[row.status],
      Source: row.source ?? "",
      Location: row.location ?? "",
      "Min salary": row.salaryMin ?? "",
      "Max salary": row.salaryMax ?? "",
      Applied: toDateInputValue(row.appliedAt),
      "Follow up": toDateInputValue(row.followUpAt),
      "Job link": row.url ?? "",
      Notes: row.notes ?? "",
    })),
  );
  // The BOM makes Excel open the file as UTF-8, so names like "Zürich" stay readable.
  return `﻿${csv}`;
}

export function exportFileName(extension: "csv" | "json") {
  return `jobtrack-${toDateInputValue(new Date())}.${extension}`;
}
