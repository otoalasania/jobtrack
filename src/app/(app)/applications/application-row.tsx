"use client";

import { useOptimistic, useState, useTransition } from "react";
import { cn } from "cn";
import type { Application } from "@/db/schema";
import { updateApplicationStatus } from "@/actions/applications";
import type { ApplicationStatus } from "@/lib/application-status";
import { formatDate } from "@/lib/format";
import { followUpState } from "@/lib/follow-up";
import { useToday } from "@/components/today-context";
import { StatusSelect } from "@/components/status-select";
import { Checkbox } from "@/components/ui/checkbox";
import { FollowUpChip } from "./follow-up-chip";

type ApplicationRowProps = {
  application: Application;
  selected: boolean;
  onSelect: (checked: boolean, shiftKey: boolean) => void;
  onOpen: () => void;
};

function useStatusChange(application: Application) {
  const [status, setOptimisticStatus] = useOptimistic(application.status);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function changeStatus(next: ApplicationStatus) {
    setError(null);
    startTransition(async () => {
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

  const quiet = selected ? "" : "text-muted-foreground";

  return (
    <tr
      onClick={onOpen}
      data-selected={selected || undefined}
      className={cn(
        "group/row h-12 cursor-pointer border-b-[1px] last:border-b-0",
        selected ? "bg-title-bar text-title-bar-foreground" : "even:bg-row-alt hover:bg-row-hover",
      )}
    >
      <td
        className="w-12 py-1.5 pl-3.5"
        onClick={(event) => event.stopPropagation()}
        onMouseDown={(event) => event.shiftKey && event.preventDefault()}
      >
        <Checkbox
          checked={selected}
          className="data-checked:border-black data-checked:bg-white data-checked:text-black"
          aria-label={`Select ${application.company}`}
          onCheckedChange={(checked, details) =>
            onSelect(checked, (details.event as MouseEvent | undefined)?.shiftKey ?? false)
          }
        />
      </td>
      <td className="max-w-56 px-3 py-1.5">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onOpen();
          }}
          className="block max-w-full truncate text-left font-semibold text-link underline underline-offset-4 group-data-selected/row:text-title-bar-foreground focus-visible:outline-offset-0 group-data-selected/row:focus-visible:outline-title-bar-foreground"
        >
          {application.company}
        </button>
        {error && <p className="mt-1 w-fit border bg-card px-1.5 text-xs text-destructive">{error}</p>}
      </td>
      <td className="max-w-60 truncate px-3 py-1.5">{application.role}</td>
      <td className="px-3 py-1" onClick={(event) => event.stopPropagation()}>
        <StatusSelect variant="pill" value={status} onChange={changeStatus} />
      </td>
      <td className={cn("max-w-40 truncate px-3 py-1.5", quiet)}>{application.source ?? ""}</td>
      <td className={cn("max-w-40 truncate px-3 py-1.5", quiet)}>{application.location ?? ""}</td>
      <td className={cn("px-3 py-1.5 whitespace-nowrap tabular-nums", quiet)}>
        {formatDate(application.appliedAt) ?? ""}
      </td>
      <td className={cn("px-3 py-1.5 whitespace-nowrap tabular-nums", followUp === "past" && quiet)}>
        {followUp === "soon" ? (
          <FollowUpChip soon className="w-34">{formatDate(application.followUpAt)}</FollowUpChip>
        ) : (
          (formatDate(application.followUpAt) ?? "")
        )}
      </td>
    </tr>
  );
}

export function ApplicationCard({ application, onOpen }: { application: Application; onOpen: () => void }) {
  const { status, error, changeStatus } = useStatusChange(application);
  const today = useToday();
  const followUp = followUpState(application.followUpAt, today);
  const meta = [application.source, formatDate(application.appliedAt)].filter(Boolean).join(" · ");

  return (
    <li className="relative border-b p-3 last:border-b-0 even:bg-row-alt active:bg-row-hover">
      <div className="flex items-start gap-3">
        <div className="grid min-w-0 flex-1 gap-0.5">
          <button
            type="button"
            onClick={onOpen}
            className="truncate text-left font-semibold text-link underline underline-offset-4 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-ring"
          >
            {application.company}
          </button>
          <span className="truncate text-sm text-muted-foreground">{application.role}</span>
        </div>
        <div className="relative">
          <StatusSelect variant="pill" value={status} onChange={changeStatus} />
        </div>
      </div>
      {(meta || followUp) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {meta && <span>{meta}</span>}
          {application.followUpAt && followUp !== "past" && (
            <FollowUpChip soon={followUp === "soon"}>Follow up {formatDate(application.followUpAt)}</FollowUpChip>
          )}
        </div>
      )}
      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
    </li>
  );
}
