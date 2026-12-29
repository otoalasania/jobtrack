"use client";

import { cn } from "cn";
import {
  APPLICATION_STATUSES,
  STATUS_COLORS,
  STATUS_HINTS,
  STATUS_LABELS,
  type ApplicationStatus,
} from "@/lib/application-status";
import { StatusDot } from "@/components/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const items = APPLICATION_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }));

type StatusSelectProps = {
  value: ApplicationStatus;
  onChange: (status: ApplicationStatus) => void;
  // "pill" looks like a status badge, for use inside the list.
  variant?: "field" | "pill";
  id?: string;
  disabled?: boolean;
  onBlur?: () => void;
};

export function StatusSelect({ value, onChange, variant = "field", id, disabled, onBlur }: StatusSelectProps) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => next && onChange(next as ApplicationStatus)}
      disabled={disabled}
    >
      <SelectTrigger
        id={id}
        onBlur={onBlur}
        aria-label={variant === "pill" ? "Change status" : undefined}
        className={cn(
          variant === "field" && "w-full",
          variant === "pill" &&
            `w-28 gap-1 border-status-foreground pr-1 pl-2 text-xs font-bold data-[size=default]:h-8 ${STATUS_COLORS[value].badge}`,
        )}
      >
        <SelectValue>
          {(status: ApplicationStatus) => (
            <span className="flex items-center gap-2">
              {/* The pill itself has the status color, so it needs no square. */}
              {variant === "field" && <StatusDot status={status} />}
              {STATUS_LABELS[status]}
            </span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent
        // The pill is small, so let its menu be wider and open below it instead of over it.
        alignItemWithTrigger={variant === "field"}
        align="end"
        className={cn(variant === "pill" && "w-auto min-w-40")}
      >
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            <span className="flex items-center gap-2">
              <StatusDot status={item.value} />
              <span>{item.label}</span>
              {variant === "field" && (
                <span className="text-xs text-muted-foreground">{STATUS_HINTS[item.value]}</span>
              )}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
