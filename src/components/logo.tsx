import { cn } from "cn";

// Three board columns, getting shorter like a job search does: many saved, fewer interviews, one offer.
// The gradient runs from the "Applied" blue to the "Offer" green.
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-sky-500 to-emerald-500 shadow-sm ring-1 ring-black/5 ring-inset",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-[70%]" fill="white">
        <rect x="3.5" y="4" width="4.5" height="16" rx="1.5" />
        <rect x="9.75" y="4" width="4.5" height="11" rx="1.5" opacity="0.85" />
        <rect x="16" y="4" width="4.5" height="6" rx="1.5" opacity="0.7" />
      </svg>
    </span>
  );
}

export function Logo({ className, markClassName }: { className?: string; markClassName?: string }) {
  return (
    <span className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}>
      <LogoMark className={markClassName} />
      <span>JobTrack</span>
    </span>
  );
}
