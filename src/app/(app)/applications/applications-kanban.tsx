"use client";

import { useOptimistic, useState, useTransition } from "react";
import { BellIcon } from "lucide-react";
import { cn } from "cn";
import type { Application } from "@/db/schema";
import { updateApplicationStatus } from "@/actions/applications";
import {
  APPLICATION_STATUSES,
  STATUS_HINTS,
  STATUS_LABELS,
  type ApplicationStatus,
} from "@/lib/application-status";
import { formatDate } from "@/lib/format";
import { followUpState } from "@/lib/follow-up";
import { useToday } from "@/components/today-context";
import { StatusDot } from "@/components/status-badge";

type Move = { id: string; status: ApplicationStatus };

type ApplicationsKanbanProps = {
  rows: Application[];
  onOpen: (application: Application) => void;
};

export function ApplicationsKanban({ rows, onOpen }: ApplicationsKanbanProps) {
  // Cards jump to the new column right away and roll back if saving fails.
  const [optimisticRows, moveCard] = useOptimistic(rows, (current, move: Move) =>
    current.map((row) => (row.id === move.id ? { ...row, status: move.status } : row)),
  );
  const [, startTransition] = useTransition();
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overColumn, setOverColumn] = useState<ApplicationStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  function drop(status: ApplicationStatus) {
    const id = draggingId;
    setDraggingId(null);
    setOverColumn(null);
    const card = optimisticRows.find((row) => row.id === id);
    if (!id || !card || card.status === status) return;

    setError(null);
    startTransition(async () => {
      moveCard({ id, status });
      const result = await updateApplicationStatus(id, status);
      if (result.error) setError(`${card.company}: ${result.error}`);
    });
  }

  return (
    <>
      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <p className="mb-3 text-sm text-muted-foreground">
        {/* Dragging needs a mouse; on touch screens the card opens and you pick the status there. */}
        <span className="pointer-coarse:hidden">Drag a card to another column to change its status. Click it to edit.</span>
        <span className="hidden pointer-coarse:inline">Tap a card to edit it or change its status.</span>
      </p>

      <div className="-mx-6 overflow-x-auto px-6 pb-4">
        <div className="grid min-w-[960px] grid-cols-5 gap-3">
          {APPLICATION_STATUSES.map((status) => {
            const cards = optimisticRows.filter((row) => row.status === status);
            return (
              <section
                key={status}
                aria-label={STATUS_LABELS[status]}
                onDragOver={(event) => {
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                  if (overColumn !== status) setOverColumn(status);
                }}
                onDragLeave={(event) => {
                  // Leaving into a card inside the column still counts as "over".
                  if (!event.currentTarget.contains(event.relatedTarget as Node)) setOverColumn(null);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  drop(status);
                }}
                className={cn(
                  "flex min-h-64 flex-col rounded-xl border bg-muted/40 p-2 transition-colors",
                  overColumn === status && "border-foreground/30 bg-muted",
                )}
              >
                <header className="flex items-center gap-2 px-1.5 pt-1 pb-2.5" title={STATUS_HINTS[status]}>
                  <StatusDot status={status} />
                  <h2 className="text-sm font-medium">{STATUS_LABELS[status]}</h2>
                  <span className="ml-auto text-xs text-muted-foreground tabular-nums">{cards.length}</span>
                </header>

                <ul className="grid gap-2">
                  {cards.map((application) => (
                    <KanbanCard
                      key={application.id}
                      application={application}
                      dragging={draggingId === application.id}
                      onDragStart={() => setDraggingId(application.id)}
                      onDragEnd={() => {
                        setDraggingId(null);
                        setOverColumn(null);
                      }}
                      onOpen={() => onOpen(application)}
                    />
                  ))}
                </ul>

                {cards.length === 0 && (
                  <p className="m-auto px-4 py-6 text-center text-xs text-muted-foreground">
                    Drop cards here
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}

type KanbanCardProps = {
  application: Application;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onOpen: () => void;
};

function KanbanCard({ application, dragging, onDragStart, onDragEnd, onOpen }: KanbanCardProps) {
  const today = useToday();
  const followUp = followUpState(application.followUpAt, today);
  const meta = [application.source, formatDate(application.appliedAt)].filter(Boolean).join(" · ");

  return (
    // The card itself is the button: Chrome won't start a drag from a <button> inside it.
    <li
      draggable
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        // Firefox won't start a drag without some data set.
        event.dataTransfer.setData("text/plain", application.id);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className={cn(
        "grid cursor-grab gap-0.5 rounded-lg border bg-background p-3 shadow-xs transition-opacity outline-none select-none hover:border-foreground/20 focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing",
        dragging && "opacity-40",
      )}
    >
      <span className="truncate text-sm font-medium">{application.company}</span>
      <span className="truncate text-sm text-muted-foreground">{application.role}</span>
      {meta && <span className="mt-1.5 truncate text-xs text-muted-foreground">{meta}</span>}
      {followUp === "soon" && (
        <span className="mt-1.5 flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
          <BellIcon className="size-3" /> Follow up {formatDate(application.followUpAt)}
        </span>
      )}
    </li>
  );
}
