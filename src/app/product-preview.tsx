"use client";

import { useEffect, useState } from "react";
import { BellIcon, KanbanIcon, SearchIcon, Table2Icon, TrendingUpIcon } from "lucide-react";
import { STATUS_LABELS, type ApplicationStatus } from "@/lib/application-status";
import { StatusBadge, StatusDot } from "@/components/status-badge";

type PreviewJob = {
  company: string;
  role: string;
  status: ApplicationStatus;
  source: string;
  applied?: string;
  followUp?: string;
};

// A static picture of the app, built from the real components' styles,
// so it always matches the app and never goes stale like a screenshot would.
// The table and the board show the same jobs, like the real app does.
const jobs: PreviewJob[] = [
  { company: "Starling Labs", role: "Frontend Engineer", status: "saved", source: "Referral" },
  { company: "Meridian Travel", role: "React Developer", status: "saved", source: "LinkedIn" },
  { company: "Northwind Labs", role: "Frontend Developer", status: "applied", source: "LinkedIn", applied: "Nov 23", followUp: "Nov 30" },
  { company: "Brightline", role: "React Engineer", status: "applied", source: "Company site", applied: "Nov 21" },
  { company: "Pixel & Pine", role: "UI Engineer", status: "interview", source: "Referral", applied: "Nov 17", followUp: "Tomorrow" },
  { company: "Cloudberry", role: "Full Stack Developer", status: "applied", source: "Indeed", applied: "Nov 14" },
  { company: "Lumen Health", role: "Frontend Developer", status: "interview", source: "Glassdoor", applied: "Nov 10" },
  { company: "Harbor & Co", role: "Web Developer", status: "rejected", source: "LinkedIn", applied: "Nov 6" },
  { company: "Quartzline", role: "TypeScript Developer", status: "offer", source: "Recruiter", applied: "Nov 2" },
];

const boardStatuses: ApplicationStatus[] = ["saved", "applied", "interview", "offer"];

type View = "table" | "board";

const SWITCH_EVERY_MS = 4000;

export function ProductPreview() {
  const [view, setView] = useState<View>("board");
  // Clicking a view stops the slideshow, so it doesn't change under your cursor.
  const [autoplay, setAutoplay] = useState(true);

  useEffect(() => {
    if (!autoplay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => setView((v) => (v === "table" ? "board" : "table")), SWITCH_EVERY_MS);
    return () => clearInterval(timer);
  }, [autoplay]);

  function choose(next: View) {
    setAutoplay(false);
    setView(next);
  }

  return (
    <div className="relative">
      {/* Soft color behind the window so the hero doesn't feel flat. */}
      <div
        aria-hidden
        className="absolute -inset-x-10 -inset-y-12 -z-10 rounded-full bg-linear-to-tr from-sky-200/70 via-emerald-100/60 to-amber-100/70 blur-3xl dark:from-sky-900/40 dark:via-emerald-900/30 dark:to-amber-900/30"
      />

      <figure
        aria-label="A preview of JobTrack showing your applications as a table or as a board"
        className="overflow-hidden rounded-2xl border bg-background shadow-2xl shadow-black/15"
      >
        <div className="flex items-center gap-3 border-b bg-muted/50 px-4 py-3">
          <span className="flex gap-1.5" aria-hidden>
            <span className="size-2.5 rounded-full bg-red-400" />
            <span className="size-2.5 rounded-full bg-amber-400" />
            <span className="size-2.5 rounded-full bg-emerald-400" />
          </span>
          <span className="ml-1 text-sm font-medium">Applications</span>
          <span className="text-xs text-muted-foreground">{jobs.length}</span>

          <span className="ml-auto hidden h-7 w-36 items-center gap-1.5 rounded-md border bg-background px-2 text-xs text-muted-foreground sm:flex">
            <SearchIcon className="size-3.5" /> Search…
          </span>
          <div className="flex rounded-lg border bg-background p-0.5 sm:ml-0 max-sm:ml-auto">
            <ViewButton active={view === "table"} onClick={() => choose("table")} icon={Table2Icon} label="Table" />
            <ViewButton active={view === "board"} onClick={() => choose("board")} icon={KanbanIcon} label="Board" />
          </div>
        </div>

        {/* Both views stay mounted and cross-fade, so the window never changes size. */}
        <div className="relative h-100">
          <ViewPane active={view === "table"}>
            <TablePreview />
          </ViewPane>
          <ViewPane active={view === "board"}>
            <BoardPreview />
          </ViewPane>
        </div>
      </figure>

      <FloatingCard className="-bottom-6 -left-8">
        <span className="flex size-8 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400">
          <BellIcon className="size-4" />
        </span>
        <span className="grid">
          <span className="text-sm font-medium">Follow up with Pixel &amp; Pine</span>
          <span className="text-xs text-muted-foreground">Interview · tomorrow</span>
        </span>
      </FloatingCard>

      <FloatingCard className="-right-6 -bottom-10">
        <span className="flex size-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
          <TrendingUpIcon className="size-4" />
        </span>
        <span className="grid">
          <span className="text-sm font-medium">33% got an interview</span>
          <span className="text-xs text-muted-foreground">This month</span>
        </span>
      </FloatingCard>
    </div>
  );
}

function ViewButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Table2Icon;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex h-6 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
        active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      <Icon className="size-3.5" /> {label}
    </button>
  );
}

function ViewPane({ active, children }: { active: boolean; children: React.ReactNode }) {
  return (
    <div
      aria-hidden={!active}
      inert={!active}
      className={`absolute inset-0 transition-all duration-500 ease-out motion-reduce:transition-none ${
        active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      {children}
    </div>
  );
}

function FloatingCard({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <div
      aria-hidden
      className={`absolute hidden items-center gap-3 rounded-xl border bg-background/95 py-2.5 pr-4 pl-2.5 text-left shadow-xl shadow-black/10 backdrop-blur lg:flex ${className}`}
    >
      {children}
    </div>
  );
}

function TablePreview() {
  return (
    <div className="h-full p-4">
      <div className="overflow-hidden rounded-xl border">
        <table className="w-full text-left text-[13px]">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Company</th>
              <th className="hidden px-3 py-2 font-medium sm:table-cell">Role</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="hidden px-3 py-2 font-medium xl:table-cell">Source</th>
              <th className="hidden px-3 py-2 font-medium sm:table-cell">Applied</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.company} className="border-b last:border-b-0">
                <td className="max-w-36 truncate px-3 py-1.5 font-medium">{job.company}</td>
                <td className="hidden max-w-44 truncate px-3 py-1.5 sm:table-cell">{job.role}</td>
                <td className="px-3 py-1">
                  <StatusBadge status={job.status} />
                </td>
                <td className="hidden truncate px-3 py-1.5 text-muted-foreground xl:table-cell">{job.source}</td>
                <td className="hidden px-3 py-1.5 whitespace-nowrap text-muted-foreground tabular-nums sm:table-cell">
                  {job.applied ?? ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function BoardPreview() {
  return (
    <div className="grid h-full grid-cols-2 gap-2 p-4 sm:grid-cols-4">
      {boardStatuses.map((status, index) => {
        const cards = jobs.filter((job) => job.status === status);
        return (
          <div
            key={status}
            // Two columns fit on a phone; all four from tablets up.
            className={`min-w-0 flex-col rounded-xl border bg-muted/40 p-1.5 ${index > 1 ? "hidden sm:flex" : "flex"}`}
          >
            <div className="flex items-center gap-2 px-1.5 pt-1 pb-2 text-left">
              <StatusDot status={status} />
              <span className="truncate text-[13px] font-medium">{STATUS_LABELS[status]}</span>
              <span className="ml-auto text-xs text-muted-foreground">{cards.length}</span>
            </div>
            <div className="grid gap-1.5">
              {cards.map((card) => (
                <div key={card.company} className="grid gap-0.5 rounded-lg border bg-background p-2.5 text-left shadow-xs">
                  <span className="truncate text-[13px] font-medium">{card.company}</span>
                  <span className="truncate text-xs text-muted-foreground">{card.role}</span>
                  <span className="mt-1 truncate text-[11px] text-muted-foreground">
                    {card.applied ? `${card.source} · ${card.applied}` : card.source}
                  </span>
                  {card.followUp && (
                    <span className="mt-1 flex items-center gap-1 truncate text-[11px] font-medium text-amber-700 dark:text-amber-400">
                      <BellIcon className="size-3 shrink-0" /> {card.followUp}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
