"use client";

import { useState, useTransition } from "react";
import { DownloadIcon, Trash2Icon } from "lucide-react";
import type { Application } from "@/db/schema";
import { bulkDelete, bulkUpdateStatus } from "@/actions/applications";
import { APPLICATION_STATUSES, STATUS_LABELS, type ApplicationStatus } from "@/lib/application-status";
import { applicationsToCsv, exportFileName } from "@/lib/export";
import { StatusDot } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const statusItems = APPLICATION_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }));

function exportCsv(rows: Application[]) {
  const blob = new Blob([applicationsToCsv(rows)], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = exportFileName("csv");
  link.click();
  URL.revokeObjectURL(link.href);
}

type BulkActionsProps = {
  selected: Application[];
  onClear: () => void;
};

export function BulkActions({ selected, onClear }: BulkActionsProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (selected.length === 0) return null;
  const ids = selected.map((row) => row.id);
  const count = selected.length;
  const noun = count === 1 ? "application" : "applications";

  function changeStatus(status: ApplicationStatus) {
    setError(null);
    startTransition(async () => {
      const result = await bulkUpdateStatus(ids, status);
      if (result.error) setError(result.error);
    });
  }

  function remove() {
    setError(null);
    startTransition(async () => {
      const result = await bulkDelete(ids);
      if (result.error) {
        setError(result.error);
        return;
      }
      setConfirmOpen(false);
      onClear();
    });
  }

  return (
    // Sticks to the top of the screen, so it stays in reach however far down you select.
    <div className="sticky top-0 z-30 border-t bg-row-hover">
      {/* -mb-0.5 hides the table's top border under this bar's bottom one, so they don't double up. */}
      <div className="-mb-0.5 flex flex-wrap items-center gap-3 border-b bg-row-hover px-4 py-2.5">
        <span className="mr-1 text-sm font-bold tabular-nums">{count} selected</span>

        <Select items={statusItems} value={null} onValueChange={(value) => value && changeStatus(value)}>
          <SelectTrigger size="sm" disabled={isPending} aria-label="Change status of selected">
            <SelectValue placeholder="Set status" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} side="top">
            {statusItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                <span className="flex items-center gap-2">
                  <StatusDot status={item.value} />
                  {item.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="outline" size="sm" onClick={() => exportCsv(selected)} disabled={isPending}>
          <DownloadIcon /> Export
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => setConfirmOpen(true)}
          disabled={isPending}
        >
          <Trash2Icon /> Delete
        </Button>
        <Button variant="outline" size="sm" onClick={onClear}>
          Clear selection
        </Button>

        {error && <p className="w-full border bg-card px-3 py-1.5 text-sm text-destructive">{error}</p>}
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {count} {noun}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              They&apos;ll be deleted for good. You can&apos;t undo this. Tip: export them first if
              you want a copy.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={remove} disabled={isPending}>
              {isPending ? "Deleting…" : `Delete ${count}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
