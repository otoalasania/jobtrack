"use client";

import { useOptimistic, useState, useTransition } from "react";
import { BellIcon } from "lucide-react";
import type { Application } from "@/db/schema";
import { updateApplicationStatus } from "@/actions/applications";
import type { ApplicationStatus } from "@/lib/application-status";
import { formatDate } from "@/lib/format";
import { StatusSelect } from "@/components/status-select";

type ApplicationRowProps = {
  application: Application;
  onOpen: () => void;
};

export function ApplicationRow({ application, onOpen }: ApplicationRowProps) {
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

  const followUp =
    application.followUpAt && application.followUpAt >= startOfTodayUtc()
      ? formatDate(application.followUpAt)
      : null;

  return (
    <li className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50">
      <button
        type="button"
        onClick={onOpen}
        className="min-w-0 flex-1 rounded-md py-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <p className="truncate font-medium">{application.company}</p>
        <p className="truncate text-sm text-muted-foreground">
          {application.role}
          {application.location && ` · ${application.location}`}
        </p>
        {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      </button>
      {application.source && (
        <span className="hidden max-w-32 truncate rounded-full border px-2 py-0.5 text-xs text-muted-foreground md:inline">
          {application.source}
        </span>
      )}
      {followUp && (
        <span
          className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex"
          title="Follow-up date"
        >
          <BellIcon className="size-3.5" /> {followUp}
        </span>
      )}
      <StatusSelect variant="pill" value={status} onChange={changeStatus} />
    </li>
  );
}

// Follow-up dates are stored as UTC midnight.
function startOfTodayUtc() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}
