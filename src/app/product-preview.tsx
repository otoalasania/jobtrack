"use client";

import { useEffect, useState } from "react";
import { BellIcon, KanbanIcon, SearchIcon, Table2Icon } from "lucide-react";
import { STATUS_COLORS, STATUS_LABELS, type ApplicationStatus } from "@/lib/application-status";
import { StatusBadge } from "@/components/status-badge";
import { TitleBar } from "@/components/ui/title-bar";

type PreviewJob = {
  company: string;
  role: string;
  status: ApplicationStatus;
  source: string;
  applied?: string;
  followUp?: string;
};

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
    <figure
      aria-label="A preview of JobTrack showing your applications as a table or as a board"
      className="border bg-card text-card-foreground shadow-window"
    >
      <TitleBar>
        Applications <span className="ml-1 font-sans text-xs font-medium">{jobs.length}</span>
      </TitleBar>
      <div className="flex items-center gap-3 border-b bg-secondary px-4 py-3">
        <span className="hidden h-9 flex-1 items-center gap-2 border bg-card px-2.5 text-xs text-muted-foreground sm:flex">
          <SearchIcon className="size-3.5" /> Search…
        </span>
        <div className="flex divide-x border shadow-button">
          <ViewButton active={view === "table"} onClick={() => choose("table")} icon={Table2Icon} label="Table" />
          <ViewButton active={view === "board"} onClick={() => choose("board")} icon={KanbanIcon} label="Board" />
        </div>
      </div>

      <div className="relative h-100">
        <ViewPane active={view === "table"}>
          <TablePreview />
        </ViewPane>
        <ViewPane active={view === "board"}>
          <BoardPreview />
        </ViewPane>
      </div>
    </figure>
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
      className={`flex h-8 items-center gap-1.5 px-3 text-xs font-semibold touch:h-11 ${
        active ? "bg-foreground text-card" : "bg-secondary text-secondary-foreground hover:bg-row-hover"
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

function TablePreview() {
  return (
    <div className="h-full overflow-hidden">
      <table className="w-full text-left text-[13px]">
        <thead className="border-b">
          <tr>
            <th className="px-3 py-2 font-semibold">Company</th>
            <th className="hidden px-3 py-2 font-semibold sm:table-cell">Role</th>
            <th className="px-3 py-2 font-semibold">Status</th>
            <th className="hidden px-3 py-2 font-semibold xl:table-cell">Source</th>
            <th className="hidden px-3 py-2 font-semibold sm:table-cell">Applied</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.company} className="border-b-[1px] even:bg-row-alt">
              <td className="max-w-36 truncate px-3 py-1 font-semibold text-link">{job.company}</td>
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
  );
}

function BoardPreview() {
  return (
    <div className="grid h-full grid-cols-2 gap-3 bg-background p-4 sm:grid-cols-4">
      {boardStatuses.map((status, index) => {
        const cards = jobs.filter((job) => job.status === status);
        return (
          <div
            key={status}
            className={`min-w-0 flex-col overflow-hidden border bg-card ${index > 1 ? "hidden sm:flex" : "flex"}`}
          >
            <div className={`flex items-center gap-2 border-b px-2 py-1.5 text-left ${STATUS_COLORS[status].badge}`}>
              <span className="truncate font-heading text-base font-bold">{STATUS_LABELS[status]}</span>
              <span className="ml-auto text-xs font-semibold">{cards.length}</span>
            </div>
            <div className="grid grid-cols-1">
              {cards.map((card) => (
                <div key={card.company} className="flex h-24 flex-col border-b p-2.5 text-left">
                  <span className="truncate text-[13px] font-semibold text-link">{card.company}</span>
                  <span className="mt-0.5 truncate text-xs">{card.role}</span>
                  {card.followUp ? (
                    <span className="mt-auto flex h-6 w-fit items-center gap-1 border border-status-foreground bg-lime px-1.5 text-xs font-semibold text-status-foreground">
                      <BellIcon className="size-3 shrink-0" /> {card.followUp}
                    </span>
                  ) : (
                    <span className="mt-auto flex h-6 items-center truncate text-xs text-muted-foreground">
                      {card.applied ?? card.source}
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
