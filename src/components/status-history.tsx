"use client";

import { useEffect, useState } from "react";
import type { ApplicationStatus } from "@/lib/application-status";
import { STATUS_LABELS } from "@/lib/application-status";
import { formatDate } from "@/lib/format";
import { StatusDot } from "@/components/status-badge";

type HistoryEntry = { id: string; status: ApplicationStatus; changedAt: string };

type State = { entries: HistoryEntry[] } | { error: true } | null;

// Every status change is saved, so this shows the road a job took: Saved → Applied → Interview…
export function StatusHistory({ applicationId }: { applicationId: string }) {
  const [state, setState] = useState<State>(null);

  useEffect(() => {
    const controller = new AbortController();

    // The REST API already returns the history with the application.
    fetch(`/api/applications/${applicationId}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json() as Promise<{ data: { history: HistoryEntry[] } }>;
      })
      // Oldest first reads like a story.
      .then(({ data }) => setState({ entries: [...data.history].reverse() }))
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error("Could not load the status history", error);
          setState({ error: true });
        }
      });

    return () => controller.abort();
  }, [applicationId]);

  return (
    <section className="grid gap-3 border-t pt-5">
      <h3 className="text-sm font-medium">History</h3>

      {state === null ? (
        <div className="grid gap-3" aria-label="Loading history">
          {[0, 1].map((i) => (
            <div key={i} className="h-4 w-40 animate-pulse rounded bg-muted" />
          ))}
        </div>
      ) : "error" in state ? (
        <p className="text-sm text-muted-foreground">Couldn&apos;t load the history.</p>
      ) : state.entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">No status changes yet.</p>
      ) : (
        <ol className="grid">
          {state.entries.map((entry, index) => {
            const isLast = index === state.entries.length - 1;
            return (
              <li key={entry.id} className="relative flex gap-3 pb-4 last:pb-0">
                {/* The line joining one step to the next. */}
                {!isLast && <span aria-hidden className="absolute top-3.5 bottom-0 left-[3px] w-px bg-border" />}
                <StatusDot status={entry.status} className="mt-1.5" />
                <div className="flex flex-1 items-baseline justify-between gap-3 text-sm">
                  <span className={isLast ? "font-medium" : undefined}>{STATUS_LABELS[entry.status]}</span>
                  <time dateTime={entry.changedAt} className="text-muted-foreground tabular-nums">
                    {formatDate(new Date(entry.changedAt))}
                  </time>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
