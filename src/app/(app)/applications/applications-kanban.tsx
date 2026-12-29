"use client";

import { useOptimistic, useState, useTransition } from "react";
import { cn } from "cn";
import type { Application } from "@/db/schema";
import { updateApplicationStatus } from "@/actions/applications";
import {
  APPLICATION_STATUSES,
  STATUS_COLORS,
  STATUS_HINTS,
  STATUS_LABELS,
  type ApplicationStatus,
} from "@/lib/application-status";
import { formatDate } from "@/lib/format";
import { followUpState } from "@/lib/follow-up";
import { useToday } from "@/components/today-context";
import { FollowUpChip } from "./follow-up-chip";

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
        <p role="alert" className="mt-6 border bg-card p-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <p className="mt-6 mb-3 text-sm">
        {/* Dragging needs a mouse; on touch screens the card opens and you pick the status there. */}
        <span className="pointer-coarse:hidden">Drag a card to another column to change its status. Click it to edit.</span>
        <span className="hidden pointer-coarse:inline">Tap a card to edit it or change its status.</span>
      </p>

      <div className="-mx-3 overflow-x-auto px-3 pb-4 sm:-mx-6 sm:px-6">
        <div className="grid min-w-[1216px] grid-cols-5 gap-4">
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
                  "flex min-h-64 min-w-0 flex-col border text-card-foreground shadow-window",
                  overColumn === status ? "bg-row-hover" : "bg-card",
                )}
              >
                <header
                  className={cn("flex min-h-11 items-center gap-2 border-b px-3", STATUS_COLORS[status].badge)}
                  title={STATUS_HINTS[status]}
                >
                  <h2 className="text-lg">{STATUS_LABELS[status]}</h2>
                  <span className="ml-auto text-sm font-bold tabular-nums">{cards.length}</span>
                </header>

                <ul className="grid grid-cols-1">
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
        "grid cursor-grab gap-0.5 border-b p-3 select-none hover:bg-row-hover focus-visible:-outline-offset-3 active:cursor-grabbing",
        dragging && "opacity-40",
      )}
    >
      <span className="truncate text-sm font-bold text-link underline underline-offset-4">{application.company}</span>
      <span className="truncate text-sm text-muted-foreground">{application.role}</span>
      {meta && <span className="mt-1.5 truncate text-xs text-muted-foreground">{meta}</span>}
      {followUp === "soon" && (
        <span className="mt-2">
          <FollowUpChip soon className="px-1.5 text-[0.75rem] whitespace-nowrap">Follow up {formatDate(application.followUpAt)}</FollowUpChip>
        </span>
      )}
    </li>
  );
}
