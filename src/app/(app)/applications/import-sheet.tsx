"use client";

import { useMemo, useRef, useState } from "react";
import Papa from "papaparse";
import { ArrowLeftIcon, CheckCircle2Icon, FileUpIcon, Loader2Icon, SparklesIcon } from "lucide-react";
import { importApplications, suggestImportMapping } from "@/actions/import";
import {
  guessTargets,
  IMPORT_TARGETS,
  MAX_IMPORT_CHUNK,
  MAX_IMPORT_ROWS,
  type ImportTarget,
} from "@/lib/import/columns";
import { buildRows } from "@/lib/import/build-rows";
import { parseClipboardTable } from "@/lib/import/clipboard";
import type { Table } from "@/lib/import/links";
import { readSpreadsheetFile } from "@/lib/import/spreadsheet-file";
import { detectDayOrder, type DayOrder } from "@/lib/import/values";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";

const targetItems = Object.entries(IMPORT_TARGETS).map(([value, label]) => ({ value, label }));
const dayOrderItems = [
  { value: "day-first", label: "Day first (26/11/2026)" },
  { value: "month-first", label: "Month first (11/26/2026)" },
];

type Result = { imported: number; skipped: number; invalid: number };

type AiStatus = "idle" | "matching" | "done" | "failed";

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
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatus>("idle");
  // Lets a slow AI answer be ignored if you already moved on or changed a column yourself.
  const aiRequest = useRef(0);
  const touched = useRef(false);

  function reset() {
    aiRequest.current++;
    setAiStatus("idle");
    setPasted("");
    setTable(null);
    setTargets([]);
    setError(null);
    setProgress(null);
    setResult(null);
  }

  // Back to the paste/upload step, keeping what you pasted.
  function goBack() {
    aiRequest.current++;
    setAiStatus("idle");
    setTable(null);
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

    // Show a quick guess right away, then let AI improve it.
    const guessed = guessTargets(headers);
    setTable({ headers, rows });
    setTargets(guessed);
    setDayOrder(dayOrderFor(rows, guessed));
    touched.current = false;
    matchWithAi(headers, rows);
  }

  async function matchWithAi(headers: string[], rows: string[][]) {
    if (headers.length > 60) return;
    const request = ++aiRequest.current;
    setAiStatus("matching");

    const samples = rows
      .filter((row) => row.some((value) => value.trim()))
      .slice(0, 3)
      .map((row) => headers.map((_, i) => (row[i] ?? "").slice(0, 300)));
    const response = await suggestImportMapping({
      headers: headers.map((header) => header.slice(0, 200)),
      samples,
    });

    if (request !== aiRequest.current) return;
    if (!response.targets) {
      setAiStatus("failed");
      return;
    }
    setAiStatus("done");
    if (touched.current) return;
    setTargets(response.targets);
    setDayOrder(dayOrderFor(rows, response.targets));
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

  const preview = useMemo(
    () => (table ? buildRows(table.headers, table.rows, targets, dayOrder) : []),
    [table, targets, dayOrder],
  );
  const ready = preview.filter((row) => row.errors.length === 0);
  const broken = preview.filter((row) => row.errors.length > 0);
  const usesDates = targets.includes("appliedAt") || targets.includes("followUpAt");

  function setTarget(column: number, target: ImportTarget) {
    touched.current = true;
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
          imported > 0
            ? `${response.error} ${imported} applications were already imported.`
            : response.error,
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

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => !importing && onOpenChange(next)}
      onOpenChangeComplete={(isOpen) => !isOpen && reset()}
    >
      <SheetContent className="w-full gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-2xl">
        <SheetHeader className="px-5 pt-5 pb-4">
          <SheetTitle className="text-lg">Import applications</SheetTitle>
          <SheetDescription>
            {result
              ? "All done."
              : table
                ? "Check that each column goes to the right place."
                : "Bring in the applications you already track in a spreadsheet."}
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 pb-6">
          {result ? (
            <div className="grid justify-items-center gap-3 py-10 text-center">
              <CheckCircle2Icon className="size-10 text-emerald-500" />
              <p className="text-lg font-medium">
                Imported {result.imported} {result.imported === 1 ? "application" : "applications"}
              </p>
              <div className="text-sm text-muted-foreground">
                {result.skipped > 0 && <p>{result.skipped} skipped because you already had them.</p>}
                {result.invalid > 0 && <p>{result.invalid} skipped because company or role was missing.</p>}
              </div>
            </div>
          ) : table ? (
            <div className="grid gap-6">
              {aiStatus === "matching" && (
                <p className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm">
                  <Loader2Icon className="size-4 animate-spin" /> AI is matching your columns…
                </p>
              )}
              {aiStatus === "done" && (
                <p className="flex items-center gap-2 rounded-lg bg-muted p-3 text-sm">
                  <SparklesIcon className="size-4" /> Matched by AI. Change anything that looks wrong.
                </p>
              )}

              {aiStatus === "failed" && (
                <p className="rounded-lg bg-muted p-3 text-sm text-muted-foreground">
                  Matched by column names. Please check each one.
                </p>
              )}

              <section className="grid gap-2">
                <h3 className="font-medium">Your columns</h3>
                <ul className="divide-y rounded-xl border">
                  {table.headers.map((header, column) => {
                    const sample = table.rows.find((row) => row[column]?.trim())?.[column];
                    return (
                      <li key={column} className="grid grid-cols-[1fr_11rem] items-center gap-3 px-4 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{header || `Column ${column + 1}`}</p>
                          <p className="truncate text-xs text-muted-foreground">{sample ?? "empty"}</p>
                        </div>
                        <Select
                          items={targetItems}
                          value={targets[column]}
                          onValueChange={(value) => value && setTarget(column, value as ImportTarget)}
                        >
                          <SelectTrigger className="w-full" aria-label={`Import "${header}" as`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {targetItems.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </li>
                    );
                  })}
                </ul>
                <p className="text-xs text-muted-foreground">
                  &quot;Add to notes&quot; keeps columns we don&apos;t have, like &quot;Recruiter: Anna&quot;.
                </p>
              </section>

              {usesDates && (
                <section className="grid gap-2">
                  <Label>How are dates written?</Label>
                  <Select
                    items={dayOrderItems}
                    value={dayOrder}
                    onValueChange={(value) => value && setDayOrder(value as DayOrder)}
                  >
                    <SelectTrigger className="w-full sm:w-64">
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
                </section>
              )}

              <section className="grid gap-2">
                <h3 className="font-medium">
                  Preview <span className="font-normal text-muted-foreground">· {ready.length} ready</span>
                </h3>
                {ready.length > 0 && (
                  <ul className="divide-y rounded-xl border text-sm">
                    {ready.slice(0, 5).map((row) => (
                      <li key={row.line} className="flex items-center justify-between gap-3 px-4 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate font-medium">{row.values.company}</p>
                          <p className="truncate text-muted-foreground">{row.values.role}</p>
                        </div>
                        <StatusBadge status={row.values.status ?? "applied"} />
                      </li>
                    ))}
                    {ready.length > 5 && (
                      <li className="px-4 py-2.5 text-muted-foreground">and {ready.length - 5} more…</li>
                    )}
                  </ul>
                )}

                {broken.length > 0 && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
                    <p className="font-medium">
                      {broken.length} {broken.length === 1 ? "row" : "rows"} will be skipped
                    </p>
                    <ul className="mt-1 list-disc pl-5">
                      {broken.slice(0, 5).map((row) => (
                        <li key={row.line}>
                          Row {row.line}: {row.errors.join(", ")}
                        </li>
                      ))}
                    </ul>
                    {broken.length > 5 && <p className="mt-1">and {broken.length - 5} more.</p>}
                  </div>
                )}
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
                <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
              </div>

              <label className="grid cursor-pointer justify-items-center gap-2 rounded-xl border border-dashed p-8 text-center transition-colors hover:bg-muted/50">
                <FileUpIcon className="size-6 text-muted-foreground" />
                <span className="font-medium">Upload an Excel or CSV file</span>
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
            <p role="alert" className="mt-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 border-t px-5 py-4">
          {result ? (
            <Button className="ml-auto" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          ) : table ? (
            <>
              <Button variant="ghost" onClick={goBack} disabled={importing}>
                <ArrowLeftIcon /> Back
              </Button>
              <Button className="ml-auto" onClick={handleImport} disabled={importing || ready.length === 0}>
                {importing
                  ? `Importing ${progress} of ${ready.length}…`
                  : `Import ${ready.length} ${ready.length === 1 ? "application" : "applications"}`}
              </Button>
            </>
          ) : (
            <Button variant="ghost" className="ml-auto" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
