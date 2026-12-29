import { BellIcon } from "lucide-react";
import { cn } from "cn";

// Lime means the follow-up is close; later ones stay plain.
export function FollowUpChip({
  soon,
  className,
  children,
}: {
  soon: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 border px-2 py-0.5 text-xs font-bold tabular-nums",
        soon ? "border-status-foreground bg-lime text-status-foreground" : "bg-card text-card-foreground",
        className,
      )}
    >
      <BellIcon className="size-3 shrink-0" aria-hidden /> {children}
    </span>
  );
}
