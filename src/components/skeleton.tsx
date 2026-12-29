import { cn } from "cn";

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse border border-border/30 bg-muted", className)} />;
}
