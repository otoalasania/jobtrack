"use client";

import { Suspense, useState } from "react";
import { PlusIcon, UploadIcon } from "lucide-react";
import type { Application } from "@/db/schema";
import { createApplication, updateApplication } from "@/actions/applications";
import { toFormValues } from "@/lib/application-form-values";
import { ApplicationForm } from "@/components/application-form";
import { Pagination } from "@/components/pagination";
import { DeleteApplicationButton } from "@/components/delete-application-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ApplicationFilters } from "./application-filters";
import { ApplicationRow } from "./application-row";
import { ImportSheet } from "./import-sheet";

type Panel = { mode: "new" } | { mode: "edit"; application: Application };

type ApplicationsBoardProps = {
  rows: Application[];
  total: number;
  page: number;
  pageCount: number;
  // Current q / status, so they survive when changing pages.
  filterParams: Record<string, string | undefined>;
  // Set when the page was opened with ?new=1 or ?edit=<id>, e.g. from the dashboard.
  initialPanel: Panel | null;
};

export function ApplicationsBoard({
  rows,
  total,
  page,
  pageCount,
  filterParams,
  initialPanel,
}: ApplicationsBoardProps) {
  const isFiltered = Boolean(filterParams.q || filterParams.status);
  const [panel, setPanel] = useState<Panel | null>(initialPanel);
  const [open, setOpen] = useState(initialPanel !== null);
  const [importOpen, setImportOpen] = useState(false);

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
    <>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Applications</h1>
          <p className="text-sm text-muted-foreground">
            {total} {total === 1 ? "application" : "applications"}
            {isFiltered && " found"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <UploadIcon /> <span className="hidden sm:inline">Import</span>
          </Button>
          <Button onClick={() => show({ mode: "new" })}>
            <PlusIcon /> Add application
          </Button>
        </div>
      </div>

      {/* useSearchParams inside the filters needs a Suspense boundary. */}
      <Suspense>
        <ApplicationFilters />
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
      ) : (
        <>
          <p className="mb-2 text-xs text-muted-foreground">
            Click an application to edit it, or change its status right here.
          </p>
          <ul className="divide-y overflow-hidden rounded-xl border">
            {rows.map((row) => (
              <ApplicationRow
                key={row.id}
                application={row}
                onOpen={() => show({ mode: "edit", application: row })}
              />
            ))}
          </ul>
        </>
      )}

      <Pagination page={page} pageCount={pageCount} params={filterParams} />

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
    </>
  );
}
