"use client";

import { useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import { ArrowLeftIcon, CheckCircle2Icon, FileUpIcon, Loader2Icon, SparklesIcon } from "lucide-react";
import { cleanImportRows, importApplications } from "@/actions/import";
import type { CleanedRow } from "@/lib/ai/clean-rows";
import {
  CLEAN_BATCH_SIZE,
  guessTargets,
  MAX_IMPORT_CHUNK,
  MAX_IMPORT_ROWS,
  type ImportTarget,
} from "@/lib/import/columns";
import { buildRows, rowFromCleaned, type ImportRow } from "@/lib/import/build-rows";
import { parseClipboardTable } from "@/lib/import/clipboard";
import type { Table } from "@/lib/import/links";
import { readSpreadsheetFile } from "@/lib/import/spreadsheet-file";
import { detectDayOrder, isAmbiguousDate, type DayOrder } from "@/lib/import/values";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { dayOrderItems, ImportMapping } from "./import-mapping";
import { ImportReview, SkippedRows } from "./import-review";

type Result = { imported: number; skipped: number; invalid: number };
type Mode = "ai" | "manual";

// The sheet's first data row is row 2 (row 1 is the header).
const lineOf = (index: number) => index + 2;

function dayOrderFor(rows: string[][], targets: ImportTarget[]) {
  const dateValues = rows.flatMap((row) =>
    targets.flatMap((target, i) => (target === "appliedAt" || target === "followUpAt" ? [row[i] ?? ""] : [])),
  );
  return detectDayOrder(dateValues);
}

type ImportSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ImportSheet({ open, onOpenChange }: ImportSheetProps) {
  const [pasted, setPasted] = useState("");
  const [table, setTable] = useState<Table | null>(null);
  const [targets, setTargets] = useState<ImportTarget[]>([]);
  const [dayOrder, setDayOrder] = useState<DayOrder>("day-first");
  const [mode, setMode] = useState<Mode>("ai");
  const [cleaning, setCleaning] = useState<{ done: number; total: number } | null>(null);
  const [cleaned, setCleaned] = useState<Map<number, CleanedRow> | null>(null);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  // Lets a slow AI answer be ignored once you went back or closed the panel.
  const aiRequest = useRef(0);

  function reset() {
    aiRequest.current++;
    setPasted("");
    setTable(null);
    setTargets([]);
    setMode("ai");
    setCleaning(null);
    setCleaned(null);
    setAiNote(null);
    setError(null);
    setProgress(null);
    setResult(null);
  }

  // Back to the paste/upload step, keeping what you pasted.
  function goBack() {
    aiRequest.current++;
    setTable(null);
    setCleaning(null);
    setCleaned(null);
    setAiNote(null);
    setError(null);
  }

  function loadText(text: string) {
    // Papa works out the separator itself: commas from a CSV file, tabs when pasted from a sheet.
    const { data } = Papa.parse<string[]>(text.trim(), { skipEmptyLines: "greedy" });
    const [headers, ...rows] = data;
    loadTable(headers, rows);
  }

  function handlePaste(event: React.ClipboardEvent<HTMLTextAreaElement>) {
    const html = event.clipboardData.getData("text/html");
    const table = html.includes("<table") ? parseClipboardTable(html) : null;
    if (!table) return; // plain text: let the normal paste happen

    event.preventDefault();
    loadTable(table.headers, table.rows);
  }

  async function loadFile(file: File) {
    setError(null);
    try {
      const table = await readSpreadsheetFile(file);
      if (!table) {
        setError("That file looks empty.");
        return;
      }
      loadTable(table.headers, table.rows);
    } catch (error) {
      console.error("Could not read file", error);
      setError("We couldn't read that file. Try saving it as .xlsx or .csv.");
    }
  }

  function loadTable(headers: string[] | undefined, rows: string[][]) {
    setError(null);
    if (!headers || rows.length === 0) {
      setError("We need a header row and at least one row of data.");
      return;
    }
    if (rows.length > MAX_IMPORT_ROWS) {
      setError(`That's ${rows.length} rows. You can import up to ${MAX_IMPORT_ROWS} at once.`);
      return;
    }

    // The keyword guess is the fallback for anything the AI can't handle.
    const guessed = guessTargets(headers);
    setTable({ headers, rows });
    setTargets(guessed);
    setDayOrder(dayOrderFor(rows, guessed));
    cleanWithAi({ headers, rows });
  }

  async function cleanWithAi({ headers, rows }: Table) {
    const request = ++aiRequest.current;
    setMode("ai");
    setCleaned(null);
    setAiNote(null);
    setCleaning({ done: 0, total: rows.length });

    const batches: { row: number; cells: string[] }[][] = [];
    for (let start = 0; start < rows.length; start += CLEAN_BATCH_SIZE) {
      batches.push(
        rows.slice(start, start + CLEAN_BATCH_SIZE).map((cells, i) => ({
          row: lineOf(start + i),
          cells: headers.map((_, column) => (cells[column] ?? "").slice(0, 1000)),
        })),
      );
    }

    const results = new Map<number, CleanedRow>();
    let done = 0;
    let notSetUp = false;
    let limitMessage: string | null = null;

    // A few batches at a time: faster than one by one, gentler than all at once.
    let next = 0;
    async function worker() {
      while (next < batches.length && !notSetUp && !limitMessage) {
        const batch = batches[next++];
        const response = await cleanImportRows({ headers: headers.map((h) => h.slice(0, 200)), rows: batch });
        if (request !== aiRequest.current) return;
        if (response.error?.includes("isn't set up")) notSetUp = true;
        if (response.rateLimited) limitMessage = response.error ?? null;
        response.rows?.forEach((row) => results.set(row.row, row));
        done += batch.length;
        setCleaning({ done, total: rows.length });
      }
    }
    await Promise.all(Array.from({ length: Math.min(3, batches.length) }, worker));
    if (request !== aiRequest.current) return;

    setCleaning(null);
    if (results.size === 0) {
      setMode("manual");
      setAiNote(
        notSetUp
          ? "AI isn't set up, so match the columns yourself."
          : limitMessage
            ? `${limitMessage} You can still match the columns yourself.`
            : "AI couldn't read your sheet, so match the columns yourself.",
      );
      return;
    }

    const missed = rows.length - results.size;
    if (missed > 0) {
      const missedNote = `AI didn't read ${missed} ${missed === 1 ? "row" : "rows"}; those were matched by column names.`;
      setAiNote(limitMessage ? `${limitMessage} ${missedNote}` : missedNote);
    }
    // One day order for the whole sheet, worked out from every date the AI found.
    const dateTexts = [...results.values()].flatMap((row) =>
      [row.appliedAtText, row.followUpAtText].filter((text): text is string => Boolean(text)),
    );
    setDayOrder(detectDayOrder(dateTexts));
    setCleaned(results);
  }

  const manualRows = useMemo(
    () => (table ? buildRows(table.headers, table.rows, targets, dayOrder) : []),
    [table, targets, dayOrder],
  );
  // AI rows where we have them, the column-name guess for anything the AI missed.
  const aiRows = useMemo(() => {
    if (!cleaned) return null;
    const byLine = new Map<number, ImportRow>();
    cleaned.forEach((row, line) => byLine.set(line, rowFromCleaned(row, line, dayOrder)));
    return byLine;
  }, [cleaned, dayOrder]);
  const rows = mode === "ai" && aiRows ? manualRows.map((row) => aiRows.get(row.line) ?? row) : manualRows;
  // Only ask about day order when some dates could really be read both ways.
  const hasAmbiguousDates = cleaned
    ? [...cleaned.values()].some(
        (row) => isAmbiguousDate(row.appliedAtText ?? "") || isAmbiguousDate(row.followUpAtText ?? ""),
      )
    : false;
  const ready = rows.filter((row) => row.errors.length === 0);
  const broken = rows.filter((row) => row.errors.length > 0);

  function setTarget(column: number, target: ImportTarget) {
    setTargets((current) =>
      current.map((existing, i) => {
        if (i === column) return target;
        // Company, role, etc. can only come from one column: the old one moves to notes.
        if (existing === target && target !== "extra" && target !== "skip") return "extra";
        return existing;
      }),
    );
  }

  async function handleImport() {
    setError(null);
    setProgress(0);
    let imported = 0;
    let skipped = 0;

    for (let start = 0; start < ready.length; start += MAX_IMPORT_CHUNK) {
      const chunk = ready.slice(start, start + MAX_IMPORT_CHUNK).map((row) => row.values);
      const response = await importApplications(chunk);
      if (response.error) {
        setError(
          imported > 0 ? `${response.error} ${imported} applications were already imported.` : response.error,
        );
        setProgress(null);
        return;
      }
      imported += response.imported ?? 0;
      skipped += response.skipped ?? 0;
      setProgress(start + chunk.length);
    }

    setProgress(null);
    setResult({ imported, skipped, invalid: broken.length });
  }

  const importing = progress !== null;
  const description = result
    ? "All done."
    : cleaning
      ? "Reading your sheet…"
      : table
        ? "Check everything looks right, then import."
        : "Bring in the applications you already track in a spreadsheet.";

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => !importing && onOpenChange(next)}
      onOpenChangeComplete={(isOpen) => !isOpen && reset()}
    >
      <SheetContent className="w-full gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-3xl">
        <SheetHeader>
          <SheetTitle>Import applications</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 pb-6">
          {result ? (
            <div className="grid justify-items-center gap-3 py-10 text-center">
              <span className="flex size-14 items-center justify-center border border-status-foreground bg-status-offer text-status-foreground">
                <CheckCircle2Icon className="size-8" />
              </span>
              <p className="font-heading text-xl font-semibold">
                Imported {result.imported} {result.imported === 1 ? "application" : "applications"}
              </p>
              <div className="text-sm text-muted-foreground">
                {result.skipped > 0 && <p>{result.skipped} skipped because you already had them.</p>}
                {result.invalid > 0 && <p>{result.invalid} skipped because company or role was missing.</p>}
              </div>
            </div>
          ) : table && cleaning ? (
            <div className="grid justify-items-center gap-4 py-16 text-center">
              <SparklesIcon className="size-8 text-muted-foreground" />
              <div>
                <p className="font-bold">AI is reading your rows</p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  {cleaning.done} of {cleaning.total}
                </p>
              </div>
              <div className="h-5 w-64 border bg-card p-0.5">
                <div
                  className="h-full bg-chart-1 transition-[width] duration-500"
                  style={{ width: `${Math.max(5, (cleaning.done / cleaning.total) * 100)}%` }}
                />
              </div>
              <p className="max-w-sm text-xs text-muted-foreground">
                It picks the right fields, reads dates and salaries, and moves extra info into notes.
              </p>
            </div>
          ) : table ? (
            <div className="grid gap-5">
              {mode === "ai" && cleaned ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border bg-row-alt p-3 text-sm">
                  <p className="flex items-center gap-2">
                    <SparklesIcon className="size-4" /> AI cleaned your rows. Hover a row to see its notes.
                  </p>
                  <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setMode("manual")}>
                    Match columns myself
                  </Button>
                </div>
              ) : (
                cleaned && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border bg-row-alt p-3 text-sm">
                    <p>You&apos;re matching columns yourself.</p>
                    <Button variant="link" size="sm" className="h-auto p-0" onClick={() => setMode("ai")}>
                      <SparklesIcon /> Use the AI result
                    </Button>
                  </div>
                )
              )}
              {aiNote && <p className="border bg-row-alt p-3 text-sm">{aiNote}</p>}

              {mode === "ai" && hasAmbiguousDates && (
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span>Your dates are written as</span>
                  <Select
                    items={dayOrderItems}
                    value={dayOrder}
                    onValueChange={(value) => value && setDayOrder(value as DayOrder)}
                  >
                    <SelectTrigger size="sm" className="w-56" aria-label="How dates are written">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {dayOrderItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {mode === "manual" && (
                <ImportMapping
                  table={table}
                  targets={targets}
                  onTargetChange={setTarget}
                  dayOrder={dayOrder}
                  onDayOrderChange={setDayOrder}
                />
              )}

              <section className="grid gap-2">
                <h3 className="font-bold">
                  Preview <span className="font-normal text-muted-foreground">· {ready.length} ready</span>
                </h3>
                <ImportReview rows={ready} />
                <SkippedRows rows={broken} />
              </section>
            </div>
          ) : (
            <div className="grid gap-6">
              <section className="grid gap-2">
                <Label htmlFor="import-paste">Paste from Google Sheets or Excel</Label>
                <p className="text-sm text-muted-foreground">
                  Select your table including the header row, copy it, and paste it here. Links
                  inside cells come along too.
                </p>
                <Textarea
                  id="import-paste"
                  value={pasted}
                  onChange={(event) => setPasted(event.target.value)}
                  onPaste={handlePaste}
                  rows={8}
                  className="max-h-80 font-mono text-xs"
                  placeholder={"Company\tRole\tStatus\tDate applied\nAcme\tFrontend Developer\tApplied\t20/11/2026"}
                />
                <Button
                  type="button"
                  className="justify-self-end"
                  disabled={!pasted.trim()}
                  onClick={() => loadText(pasted)}
                >
                  Continue
                </Button>
              </section>

              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-0.5 flex-1 bg-border" /> or <span className="h-0.5 flex-1 bg-border" />
              </div>

              <label className="grid cursor-pointer justify-items-center gap-2 border border-dashed p-8 text-center hover:bg-row-hover focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-ring">
                <FileUpIcon className="size-6 text-muted-foreground" />
                <span className="font-bold">Upload an Excel or CSV file</span>
                <span className="text-sm text-muted-foreground">
                  In Google Sheets: File → Download → Microsoft Excel (.xlsx). Excel files keep the
                  links in your cells, CSV files don&apos;t.
                </span>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv,.tsv,.txt"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) loadFile(file);
                    event.target.value = "";
                  }}
                />
              </label>
            </div>
          )}

          {error && (
            <p role="alert" className="mt-4 border border-destructive bg-card p-3 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 border-t bg-secondary px-5 py-4">
          {result ? (
            <Button className="ml-auto" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          ) : table ? (
            <>
              <Button variant="outline" onClick={goBack} disabled={importing}>
                <ArrowLeftIcon /> Back
              </Button>
              <Button
                className="ml-auto"
                onClick={handleImport}
                disabled={importing || cleaning !== null || ready.length === 0}
              >
                {importing ? (
                  <>
                    <Loader2Icon className="animate-spin" /> Importing {progress} of {ready.length}…
                  </>
                ) : (
                  `Import ${ready.length} ${ready.length === 1 ? "application" : "applications"}`
                )}
              </Button>
            </>
          ) : (
            <Button variant="outline" className="ml-auto" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
