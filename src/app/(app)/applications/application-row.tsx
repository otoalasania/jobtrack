"use client";

import { useOptimistic, useState, useTransition } from "react";
import type { Application } from "@/db/schema";
import { updateApplicationStatus } from "@/actions/applications";
import type { ApplicationStatus } from "@/lib/application-status";
import { formatDate } from "@/lib/format";
import { StatusSelect } from "@/components/status-select";
import { Checkbox } from "@/components/ui/checkbox";

type ApplicationRowProps = {
  application: Application;
  selected: boolean;
  onSelect: (checked: boolean, shiftKey: boolean) => void;
  onOpen: () => void;
};

const DAY_MS = 24 * 60 * 60 * 1000;

// Follow-up dates are stored as UTC midnight.
function startOfTodayUtc() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
}

export function ApplicationRow({ application, selected, onSelect, onOpen }: ApplicationRowProps) {
  const [status, setOptimisticStatus] = useOptimistic(application.status);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function changeStatus(next: ApplicationStatus) {
    setError(null);
    startTransition(async () => {
      // Show the new status right away; it rolls back by itself if the save fails.
      setOptimisticStatus(next);
      const result = await updateApplicationStatus(application.id, next);
      if (result.error) setError(result.error);
    });
  }

  // Highlight follow-ups in the next 3 days so they're hard to miss.
  const followUpAt = application.followUpAt?.getTime();
  const today = startOfTodayUtc();
  const followUpSoon = followUpAt !== undefined && followUpAt >= today && followUpAt <= today + 3 * DAY_MS;
  const followUpPast = followUpAt !== undefined && followUpAt < today;

  return (
    <tr
      onClick={onOpen}
      data-selected={selected || undefined}
      className="cursor-pointer border-b transition-colors last:border-b-0 hover:bg-muted/50 data-selected:bg-sky-50 dark:data-selected:bg-sky-950/40"
    >
      <td
        className="w-10 py-1.5 pl-3"
        onClick={(event) => event.stopPropagation()}
        // Shift-click would also select page text; we only want the range of rows.
        onMouseDown={(event) => event.shiftKey && event.preventDefault()}
      >
        <Checkbox
          checked={selected}
          aria-label={`Select ${application.company}`}
          onCheckedChange={(checked, details) =>
            onSelect(checked, (details.event as MouseEvent | undefined)?.shiftKey ?? false)
          }
        />
      </td>
      <td className="max-w-56 px-3 py-1.5">
        {/* A real button so the row can be opened with the keyboard too. */}
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
          className="block max-w-full truncate rounded text-left font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {application.company}
        </button>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </td>
      <td className="max-w-64 truncate px-3 py-1.5">{application.role}</td>
      <td className="px-3 py-1" onClick={(event) => event.stopPropagation()}>
        <StatusSelect variant="pill" value={status} onChange={changeStatus} />
      </td>
      <td className="max-w-36 truncate px-3 py-1.5 text-muted-foreground">{application.source ?? ""}</td>
      <td className="max-w-40 truncate px-3 py-1.5 text-muted-foreground">{application.location ?? ""}</td>
      <td className="px-3 py-1.5 whitespace-nowrap text-muted-foreground tabular-nums">
        {formatDate(application.appliedAt) ?? ""}
      </td>
      <td
        className={`px-3 py-1.5 whitespace-nowrap tabular-nums ${
          followUpSoon
            ? "font-medium text-amber-700 dark:text-amber-400"
            : followUpPast
              ? "text-muted-foreground/60"
              : "text-muted-foreground"
        }`}
      >
        {formatDate(application.followUpAt) ?? ""}
      </td>
    </tr>
  );
}
