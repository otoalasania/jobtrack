import { cn } from "cn";
import { STATUS_COLORS, STATUS_LABELS, type ApplicationStatus } from "@/lib/application-status";

export function StatusDot({ status, className }: { status: ApplicationStatus; className?: string }) {
  return <span className={cn("size-2 shrink-0 rounded-full", STATUS_COLORS[status].dot, className)} />;
}

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
        STATUS_COLORS[status].badge,
      )}
    >
      <StatusDot status={status} />
      {STATUS_LABELS[status]}
    </span>
  );
}
