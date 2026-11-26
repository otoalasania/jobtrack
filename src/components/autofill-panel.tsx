"use client";

import { useState, useTransition } from "react";
import { SparklesIcon } from "lucide-react";
import { autofillFromPosting } from "@/actions/autofill";
import type { ExtractedApplication } from "@/lib/ai/extract-application";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type AutofillPanelProps = {
  onFill: (data: ExtractedApplication) => void;
};

export function AutofillPanel({ onFill }: AutofillPanelProps) {
  const [open, setOpen] = useState(false);
  const [posting, setPosting] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleAutofill() {
    setError(null);
    startTransition(async () => {
      const result = await autofillFromPosting(posting);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.data) {
        onFill(result.data);
        setOpen(false);
        setPosting("");
      }
    });
  }

  if (!open) {
    return (
      <Button type="button" variant="outline" onClick={() => setOpen(true)} className="justify-self-start">
        <SparklesIcon /> Autofill from job posting
      </Button>
    );
  }

  return (
    <div className="grid gap-3 rounded-xl border bg-muted/30 p-4">
      <div>
        <p className="font-medium">Paste the job posting</p>
        <p className="text-sm text-muted-foreground">
          AI fills in what it finds. Check the fields before saving.
        </p>
      </div>
      <Textarea
        value={posting}
        onChange={(event) => setPosting(event.target.value)}
        rows={6}
        className="max-h-72 bg-background"
        placeholder="Copy the whole job description and paste it here…"
        aria-label="Job posting"
        disabled={isPending}
        autoFocus
      />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={isPending}>
          Cancel
        </Button>
        <Button type="button" onClick={handleAutofill} disabled={isPending || posting.trim().length === 0}>
          <SparklesIcon /> {isPending ? "Reading…" : "Autofill"}
        </Button>
      </div>
    </div>
  );
}
