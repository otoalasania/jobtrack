import type { ImportRow } from "@/lib/import/build-rows";
import { formatDate } from "@/lib/format";
import { StatusBadge } from "@/components/status-badge";

// Every row that will be imported, so you can check the AI's work before saving.
export function ImportReview({ rows }: { rows: ImportRow[] }) {
  if (rows.length === 0) return null;

  return (
    <div className="max-h-[50vh] overflow-auto rounded-xl border">
      <table className="w-full text-sm">
        <thead className="sticky top-0 border-b bg-muted text-left text-xs text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">Company</th>
            <th className="px-3 py-2 font-medium">Role</th>
            <th className="px-3 py-2 font-medium">Status</th>
            <th className="px-3 py-2 font-medium">Applied</th>
            <th className="px-3 py-2 font-medium">Source</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            // Form inputs are loosely typed (strings or numbers), so read them as text here.
            const notes = String(row.values.notes ?? "");
            const appliedAt = String(row.values.appliedAt ?? "");
            return (
              <tr key={row.line} className="border-b last:border-b-0" title={notes || undefined}>
                <td className="max-w-40 truncate px-3 py-1.5 font-medium">{row.values.company}</td>
                <td className="max-w-48 truncate px-3 py-1.5">{row.values.role}</td>
                <td className="px-3 py-1.5">
                  <StatusBadge status={row.values.status ?? "applied"} />
                </td>
                <td className="px-3 py-1.5 whitespace-nowrap text-muted-foreground tabular-nums">
                  {appliedAt ? formatDate(new Date(`${appliedAt}T00:00:00Z`)) : ""}
                </td>
                <td className="max-w-32 truncate px-3 py-1.5 text-muted-foreground">
                  {String(row.values.source ?? "")}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function SkippedRows({ rows }: { rows: ImportRow[] }) {
  if (rows.length === 0) return null;

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
      <p className="font-medium">
        {rows.length} {rows.length === 1 ? "row" : "rows"} will be skipped
      </p>
      <ul className="mt-1 list-disc pl-5">
        {rows.slice(0, 5).map((row) => (
          <li key={row.line}>
            Row {row.line}: {row.errors.join(", ")}
          </li>
        ))}
      </ul>
      {rows.length > 5 && <p className="mt-1">and {rows.length - 5} more.</p>}
    </div>
  );
}
