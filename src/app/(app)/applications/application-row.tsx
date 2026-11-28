"use client";

import { useOptimistic, useState, useTransition } from "react";
import { BellIcon } from "lucide-react";
import type { Application } from "@/db/schema";
import { updateApplicationStatus } from "@/actions/applications";
import type { ApplicationStatus } from "@/lib/application-status";
import { formatDate } from "@/lib/format";
import { followUpState } from "@/lib/follow-up";
import { useToday } from "@/components/today-context";
import { StatusSelect } from "@/components/status-select";
import { Checkbox } from "@/components/ui/checkbox";

type ApplicationRowProps = {
  application: Application;
  selected: boolean;
  onSelect: (checked: boolean, shiftKey: boolean) => void;
  onOpen: () => void;
};

// The status pill works the same in the table row and the phone card.
function useStatusChange(application: Application) {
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

  return { status, error, changeStatus };
}

export function ApplicationRow({ application, selected, onSelect, onOpen }: ApplicationRowProps) {
  const { status, error, changeStatus } = useStatusChange(application);
  const today = useToday();
  const followUp = followUpState(application.followUpAt, today);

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
          followUp === "soon"
            ? "font-medium text-amber-700 dark:text-amber-400"
            : followUp === "past"
              ? "text-muted-foreground/60"
              : "text-muted-foreground"
        }`}
      >
        {formatDate(application.followUpAt) ?? ""}
      </td>
    </tr>
  );
}

// On a phone a seven-column table doesn't fit, so each application is a card instead.
export function ApplicationCard({ application, onOpen }: { application: Application; onOpen: () => void }) {
  const { status, error, changeStatus } = useStatusChange(application);
  const today = useToday();
  const followUp = followUpState(application.followUpAt, today);
  const meta = [application.source, formatDate(application.appliedAt)].filter(Boolean).join(" · ");

  return (
    <li className="relative rounded-xl border bg-background p-3 transition-colors hover:bg-muted/50">
      <div className="flex items-start gap-3">
        <div className="grid min-w-0 flex-1 gap-0.5">
          {/* The button covers the whole card, so a tap anywhere opens it. */}
          <button
            type="button"
            onClick={onOpen}
            className="truncate text-left font-medium outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            {application.company}
          </button>
          <span className="truncate text-sm text-muted-foreground">{application.role}</span>
        </div>
        {/* Above the card-wide button, so tapping the pill changes the status instead. */}
        <div className="relative">
          <StatusSelect variant="pill" value={status} onChange={changeStatus} />
        </div>
      </div>
      {(meta || followUp) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {meta && <span>{meta}</span>}
          {application.followUpAt && followUp !== "past" && (
            <span
              className={`flex items-center gap-1 ${followUp === "soon" ? "font-medium text-amber-700 dark:text-amber-400" : ""}`}
            >
              <BellIcon className="size-3" /> Follow up {formatDate(application.followUpAt)}
            </span>
          )}
        </div>
      )}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </li>
  );
}
