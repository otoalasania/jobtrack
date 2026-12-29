import { cn } from "cn";
import { STATUS_COLORS, STATUS_LABELS, type ApplicationStatus } from "@/lib/application-status";

export function StatusDot({ status, className }: { status: ApplicationStatus; className?: string }) {
  return <span className={cn("inline-block size-3 shrink-0 border border-status-foreground", STATUS_COLORS[status].dot, className)} />;
}

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 w-24 items-center border border-status-foreground px-2 text-xs font-semibold whitespace-nowrap",
        STATUS_COLORS[status].badge,
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
