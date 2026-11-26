"use client";

import { useState } from "react";
import { PlusIcon } from "lucide-react";
import type { Application } from "@/db/schema";
import { createApplication, updateApplication } from "@/actions/applications";
import { toFormValues } from "@/lib/application-form-values";
import { ApplicationForm } from "@/components/application-form";
import { DeleteApplicationButton } from "@/components/delete-application-button";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ApplicationRow } from "./application-row";

type Panel = { mode: "new" } | { mode: "edit"; application: Application };

type ApplicationsBoardProps = {
  rows: Application[];
  total: number;
  isFiltered: boolean;
  filters: React.ReactNode;
  pagination: React.ReactNode;
  // Set when the page was opened with ?new=1 or ?edit=<id>, e.g. from the dashboard.
  initialPanel: Panel | null;
};

export function ApplicationsBoard({
  rows,
  total,
  isFiltered,
  filters,
  pagination,
  initialPanel,
}: ApplicationsBoardProps) {
  const [panel, setPanel] = useState<Panel | null>(initialPanel);
  const [open, setOpen] = useState(initialPanel !== null);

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
        <Button onClick={() => show({ mode: "new" })}>
          <PlusIcon /> Add application
        </Button>
      </div>

      {filters}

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
              <Button className="mt-4" onClick={() => show({ mode: "new" })}>
                <PlusIcon /> Add your first application
              </Button>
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

      {pagination}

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
