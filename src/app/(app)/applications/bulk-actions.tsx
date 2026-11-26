"use client";

import { useState, useTransition } from "react";
import Papa from "papaparse";
import { DownloadIcon, Trash2Icon, XIcon } from "lucide-react";
import type { Application } from "@/db/schema";
import { bulkDelete, bulkUpdateStatus } from "@/actions/applications";
import { APPLICATION_STATUSES, STATUS_LABELS, type ApplicationStatus } from "@/lib/application-status";
import { toDateInputValue } from "@/lib/format";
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
  const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `jobtrack-${toDateInputValue(new Date())}.csv`;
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
    <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-background p-2 pl-4 shadow-lg">
        <span className="text-sm font-medium tabular-nums">{count} selected</span>
        <span className="mx-1 h-5 w-px bg-border" />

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
          variant="outline"
          size="sm"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={() => setConfirmOpen(true)}
          disabled={isPending}
        >
          <Trash2Icon /> Delete
        </Button>
        <Button variant="ghost" size="icon-sm" onClick={onClear} aria-label="Clear selection">
          <XIcon />
        </Button>

        {error && <p className="w-full text-sm text-destructive">{error}</p>}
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
