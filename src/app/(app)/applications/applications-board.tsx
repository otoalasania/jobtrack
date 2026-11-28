"use client";

import { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { KanbanIcon, PlusIcon, TableIcon, UploadIcon } from "lucide-react";
import { cn } from "cn";
import type { Application } from "@/db/schema";
import {
  filtersToParams,
  type ApplicationFilters as Filters,
  type View,
} from "@/lib/validations/application-filters";
import { createApplication, updateApplication } from "@/actions/applications";
import { toFormValues } from "@/lib/application-form-values";
import { ApplicationForm } from "@/components/application-form";
import { DeleteApplicationButton } from "@/components/delete-application-button";
import { StatusHistory } from "@/components/status-history";
import { TodayProvider } from "@/components/today-context";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ApplicationFilters } from "./application-filters";
import { ApplicationsKanban } from "./applications-kanban";
import { ApplicationsTable } from "./applications-table";
import { BulkActions } from "./bulk-actions";
import { TableFooter } from "./table-footer";
import { ImportSheet } from "./import-sheet";

type Panel = { mode: "new" } | { mode: "edit"; application: Application };

type ApplicationsBoardProps = {
  rows: Application[];
  total: number;
  pageCount: number;
  filters: Filters;
  // Set when the page was opened with ?new=1 or ?edit=<id>, e.g. from the dashboard.
  initialPanel: Panel | null;
  // The user's local day, for follow-up highlights.
  today: Date;
};

export function ApplicationsBoard({
  rows,
  total,
  pageCount,
  filters,
  initialPanel,
  today,
}: ApplicationsBoardProps) {
  const isBoard = filters.view === "board";
  // The board has a column per status, so the status filter only applies to the table.
  const isFiltered = Boolean(filters.q || (!isBoard && filters.status));
  const [panel, setPanel] = useState<Panel | null>(initialPanel);
  const [open, setOpen] = useState(initialPanel !== null);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const lastClicked = useRef<number | null>(null);

  // Rows that left the page (deleted, filtered out, other page) drop out of the selection.
  const selectedRows = rows.filter((row) => selectedIds.has(row.id));

  function selectRow(index: number, checked: boolean, shiftKey: boolean) {
    const next = new Set(selectedIds);
    // Shift-click selects everything between the last click and this one, like in a file manager.
    const from = shiftKey && lastClicked.current !== null ? Math.min(lastClicked.current, index) : index;
    const to = shiftKey && lastClicked.current !== null ? Math.max(lastClicked.current, index) : index;
    for (let i = from; i <= to; i++) {
      if (checked) next.add(rows[i].id);
      else next.delete(rows[i].id);
    }
    lastClicked.current = index;
    setSelectedIds(next);
  }

  function selectAll(checked: boolean) {
    setSelectedIds(checked ? new Set(rows.map((row) => row.id)) : new Set());
    lastClicked.current = null;
  }

  function show(next: Panel) {
    setPanel(next);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    // Drop ?new / ?edit so a refresh doesn't open the panel again.
    const url = new URL(window.location.href);
    if (url.searchParams.has("new") || url.searchParams.has("edit")) {
      url.searchParams.delete("new");
      url.searchParams.delete("edit");
      window.history.replaceState(null, "", url);
    }
  }

  return (
    <TodayProvider value={today}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Applications</h1>
          <p className="text-sm text-muted-foreground">
            {total} {total === 1 ? "application" : "applications"}
            {isFiltered && " found"}
          </p>
        </div>
        <div className="flex gap-2">
          <ViewSwitch filters={filters} />
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <UploadIcon /> <span className="hidden sm:inline">Import</span>
          </Button>
          <Button onClick={() => show({ mode: "new" })}>
            <PlusIcon /> <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add application</span>
          </Button>
        </div>
      </div>

      {/* useSearchParams inside the filters needs a Suspense boundary. */}
      <Suspense>
        <ApplicationFilters showStatus={!isBoard} />
      </Suspense>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          {isFiltered ? (
            <p className="text-muted-foreground">No applications match your search.</p>
          ) : (
            <>
              <p className="font-medium">No applications yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add the jobs you applied to, or want to apply to.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <Button onClick={() => show({ mode: "new" })}>
                  <PlusIcon /> Add your first application
                </Button>
                <Button variant="outline" onClick={() => setImportOpen(true)}>
                  <UploadIcon /> Import from a spreadsheet
                </Button>
              </div>
            </>
          )}
        </div>
      ) : isBoard ? (
        <ApplicationsKanban rows={rows} onOpen={(application) => show({ mode: "edit", application })} />
      ) : (
        <ApplicationsTable
          rows={rows}
          filters={filters}
          onOpen={(application) => show({ mode: "edit", application })}
          selected={selectedIds}
          onSelect={selectRow}
          onSelectAll={selectAll}
        />
      )}

      {!isBoard && <TableFooter filters={filters} total={total} pageCount={pageCount} />}

      {/* Room for the floating bar, so it never covers the last rows. */}
      {selectedRows.length > 0 && <div className="h-20" />}
      <BulkActions selected={selectedRows} onClear={() => selectAll(false)} />

      <ImportSheet open={importOpen} onOpenChange={setImportOpen} />

      <Sheet
        open={open}
        onOpenChange={(next) => (next ? setOpen(true) : close())}
        // Keep the content until the closing animation is done.
        onOpenChangeComplete={(isOpen) => !isOpen && setPanel(null)}
      >
        <SheetContent className="w-full gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
          {panel && (
            <>
              <SheetHeader className="px-5 pt-5 pb-4">
                <SheetTitle className="text-lg">
                  {panel.mode === "new" ? "Add application" : panel.application.company}
                </SheetTitle>
                <SheetDescription>
                  {panel.mode === "new"
                    ? "Only company and role are required."
                    : "Change anything and press Save."}
                </SheetDescription>
              </SheetHeader>

              {panel.mode === "new" ? (
                <ApplicationForm
                  action={createApplication}
                  submitLabel="Add application"
                  showAutofill
                  onSuccess={close}
                  onCancel={close}
                />
              ) : (
                <ApplicationForm
                  key={panel.application.id}
                  action={updateApplication.bind(null, panel.application.id)}
                  defaultValues={toFormValues(panel.application)}
                  submitLabel="Save"
                  onSuccess={close}
                  onCancel={close}
                  afterFields={<StatusHistory applicationId={panel.application.id} />}
                  footerStart={
                    <DeleteApplicationButton
                      id={panel.application.id}
                      company={panel.application.company}
                      onDeleted={close}
                    />
                  }
                />
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </TodayProvider>
  );
}

const views: { value: View; label: string; icon: typeof TableIcon }[] = [
  { value: "table", label: "Table", icon: TableIcon },
  { value: "board", label: "Board", icon: KanbanIcon },
];

function ViewSwitch({ filters }: { filters: Filters }) {
  return (
    <div className="flex rounded-lg border p-0.5" role="group" aria-label="View">
      {views.map((view) => {
        const active = filters.view === view.value;
        // Keep the search, but start the other view fresh otherwise.
        const params = filtersToParams({ q: filters.q, view: view.value });
        return (
          <Link
            key={view.value}
            href={`/applications${params.size ? `?${params}` : ""}`}
            aria-current={active ? "page" : undefined}
            title={`${view.label} view`}
            className={cn(
              "flex items-center gap-1.5 rounded-md px-2.5 text-sm transition-colors",
              active ? "bg-muted font-medium" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <view.icon className="size-4" />
            <span className="hidden md:inline">{view.label}</span>
          </Link>
        );
      })}
    </div>
  );
}
