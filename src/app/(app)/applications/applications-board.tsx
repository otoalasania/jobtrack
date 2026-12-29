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
import { TitleBar } from "@/components/ui/title-bar";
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
      <div className="border bg-card text-card-foreground shadow-window">
        <TitleBar>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1>Applications</h1>
            <p className="font-sans text-xs font-normal">
              {total} {total === 1 ? "application" : "applications"}
              {isFiltered && " found"}
            </p>
          </div>
        </TitleBar>

        <div className="flex flex-wrap items-center gap-3 bg-secondary p-3 sm:p-4">
          <Button onClick={() => show({ mode: "new" })}>
            <PlusIcon /> <span className="sm:hidden">Add</span>
            <span className="hidden sm:inline">Add application</span>
          </Button>
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <UploadIcon /> <span className="max-sm:sr-only">Import</span>
          </Button>
          <ViewSwitch filters={filters} />
          {/* useSearchParams inside the filters needs a Suspense boundary. */}
          <Suspense>
            <ApplicationFilters showStatus={!isBoard} />
          </Suspense>
        </div>

        <BulkActions selected={selectedRows} onClear={() => selectAll(false)} />

        {rows.length === 0 ? (
          <div className="border-t px-4 py-12 text-center">
            {isFiltered ? (
              <p>No applications match your search.</p>
            ) : (
              <>
                <p className="font-heading text-xl font-semibold">No applications yet</p>
                <p className="mt-2 text-muted-foreground">
                  Add the jobs you applied to, or want to apply to.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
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
        ) : (
          !isBoard && (
            <ApplicationsTable
              rows={rows}
              filters={filters}
              onOpen={(application) => show({ mode: "edit", application })}
              selected={selectedIds}
              onSelect={selectRow}
              onSelectAll={selectAll}
            />
          )
        )}

        {!isBoard && <TableFooter filters={filters} total={total} pageCount={pageCount} />}
      </div>

      {isBoard && rows.length > 0 && (
        <ApplicationsKanban rows={rows} onOpen={(application) => show({ mode: "edit", application })} />
      )}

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
              <SheetHeader>
                <SheetTitle>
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
    <div className="flex h-10 divide-x border shadow-button touch:h-12" role="group" aria-label="View">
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
              "flex items-center gap-2 px-3.5 text-sm font-bold",
              active ? "bg-foreground text-card" : "bg-secondary hover:bg-row-hover",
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
