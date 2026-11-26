"use client";

import { IMPORT_TARGETS, type ImportTarget } from "@/lib/import/columns";
import type { Table } from "@/lib/import/links";
import type { DayOrder } from "@/lib/import/values";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const targetItems = Object.entries(IMPORT_TARGETS).map(([value, label]) => ({ value, label }));
export const dayOrderItems = [
  { value: "day-first", label: "Day first (26/11/2026)" },
  { value: "month-first", label: "Month first (11/26/2026)" },
];

type ImportMappingProps = {
  table: Table;
  targets: ImportTarget[];
  onTargetChange: (column: number, target: ImportTarget) => void;
  dayOrder: DayOrder;
  onDayOrderChange: (order: DayOrder) => void;
};

// The manual way: pick where each column goes yourself.
export function ImportMapping({ table, targets, onTargetChange, dayOrder, onDayOrderChange }: ImportMappingProps) {
  const usesDates = targets.includes("appliedAt") || targets.includes("followUpAt");

  return (
    <>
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
                  onValueChange={(value) => value && onTargetChange(column, value as ImportTarget)}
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
            onValueChange={(value) => value && onDayOrderChange(value as DayOrder)}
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
    </>
  );
}
