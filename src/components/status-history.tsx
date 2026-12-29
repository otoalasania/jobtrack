"use client";

import { useEffect, useState, useTransition } from "react";
import { PencilIcon, PlusIcon } from "lucide-react";
import { updateHistoryNote } from "@/actions/applications";
import type { ApplicationStatus } from "@/lib/application-status";
import { STATUS_LABELS } from "@/lib/application-status";
import { formatDate } from "@/lib/format";
import { StatusDot } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type HistoryEntry = { id: string; status: ApplicationStatus; changedAt: string; note: string | null };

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
      <h3 className="text-sm font-bold">History</h3>

      {state === null ? (
        <div className="grid gap-3" aria-label="Loading history">
          {[0, 1].map((i) => (
            <div key={i} className="h-4 w-40 animate-pulse bg-muted" />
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
                {!isLast && <span aria-hidden className="absolute top-4 bottom-0 left-[5px] w-0.5 bg-border" />}
                <StatusDot status={entry.status} className="mt-1 z-10" />
                <div className="grid min-w-0 flex-1 gap-1">
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className={isLast ? "font-bold" : undefined}>{STATUS_LABELS[entry.status]}</span>
                    <time dateTime={entry.changedAt} className="text-muted-foreground tabular-nums">
                      {formatDate(new Date(entry.changedAt))}
                    </time>
                  </div>
                  <HistoryNote key={entry.id} entryId={entry.id} initialNote={entry.note} />
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

// Notes for one step, like "Talked to Sam, the hiring manager. Asked about testing."
function HistoryNote({ entryId, initialNote }: { entryId: string; initialNote: string | null }) {
  const [note, setNote] = useState(initialNote);
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function save() {
    if (draft === null) return;
    setError(null);
    startTransition(async () => {
      const result = await updateHistoryNote({ entryId, note: draft });
      if (result.error) {
        setError(result.error);
        return;
      }
      setNote(draft.trim() || null);
      setDraft(null);
    });
  }

  if (draft !== null) {
    return (
      <div className="grid gap-2">
        <Textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            // Cmd/Ctrl+Enter saves, Escape gives up, and neither reaches the form around us.
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              save();
            }
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              setDraft(null);
            }
          }}
          placeholder="Who you talked to, what they asked, how it went…"
          aria-label="Note for this step"
          rows={3}
          maxLength={2000}
          autoFocus
          disabled={isPending}
        />
        {error && <p className="text-xs text-destructive">{error}</p>}
        <div className="flex gap-2">
          <Button type="button" size="sm" variant="outline" onClick={save} disabled={isPending}>
            {isPending ? "Saving…" : "Save note"}
          </Button>
          <Button type="button" size="sm" variant="outline" onClick={() => setDraft(null)} disabled={isPending}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return note ? (
    <div className="group flex items-start gap-1">
      <p className="text-sm whitespace-pre-wrap text-muted-foreground">{note}</p>
      <button
        type="button"
        onClick={() => setDraft(note)}
        aria-label="Edit note"
        className="flex size-7 shrink-0 items-center justify-center text-link hover:bg-row-hover touch:-my-2.5 touch:size-11"
      >
        <PencilIcon className="size-3.5" />
      </button>
    </div>
  ) : (
    <button
      type="button"
      onClick={() => setDraft("")}
      className="flex items-center gap-1 justify-self-start text-xs text-link underline underline-offset-4 hover:no-underline touch:min-h-11"
    >
      <PlusIcon className="size-3" /> Add note
    </button>
  );
}
