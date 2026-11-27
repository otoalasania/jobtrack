import type { ReactNode } from "react";
import { BellIcon } from "lucide-react";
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
  { company: "Brightline", role: "React Engineer", status: "applied", source: "Company website", applied: "Nov 21" },
  { company: "Pixel & Pine", role: "UI Engineer", status: "interview", source: "Referral", applied: "Nov 17", followUp: "Tomorrow" },
  { company: "Cloudberry", role: "Full Stack Developer", status: "applied", source: "Indeed", applied: "Nov 14" },
  { company: "Lumen Health", role: "Frontend Developer", status: "interview", source: "Glassdoor", applied: "Nov 10" },
  { company: "Harbor & Co", role: "Web Developer", status: "rejected", source: "LinkedIn", applied: "Nov 6" },
  { company: "Quartzline", role: "TypeScript Developer", status: "offer", source: "Recruiter", applied: "Nov 2" },
];

const boardStatuses: ApplicationStatus[] = ["saved", "applied", "interview", "offer"];

export function ProductPreview() {
  return (
    // Decorative: screen readers get the label instead of a fake app.
    <div
      role="img"
      aria-label="JobTrack showing the same applications as a table and as a board with Saved, Applied, Interview and Offer columns"
      className="grid gap-6 md:block"
    >
      <PreviewWindow title="Table" className="md:w-[78%]">
        <TablePreview />
      </PreviewWindow>
      {/* From tablets up the board sits on top of the table, like two open windows. */}
      <PreviewWindow title="Board" className="relative md:ml-auto md:-mt-44 md:w-[78%]">
        <BoardPreview />
      </PreviewWindow>
    </div>
  );
}

function PreviewWindow({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <div className={`overflow-hidden rounded-2xl border bg-background shadow-2xl shadow-black/10 ${className ?? ""}`}>
      <div className="flex items-center gap-1.5 border-b bg-muted/50 px-4 py-3">
        <span className="size-2.5 rounded-full bg-red-400" />
        <span className="size-2.5 rounded-full bg-amber-400" />
        <span className="size-2.5 rounded-full bg-emerald-400" />
        <span className="mx-auto rounded-md bg-background px-10 py-0.5 text-xs text-muted-foreground">
          jobtrack · {title}
        </span>
      </div>
      {children}
    </div>
  );
}

function TablePreview() {
  return (
    <div className="p-4 sm:p-6">
      <div className="overflow-hidden rounded-xl border">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Company</th>
              <th className="hidden px-3 py-2 font-medium sm:table-cell">Role</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="hidden px-3 py-2 font-medium lg:table-cell">Source</th>
              <th className="hidden px-3 py-2 font-medium sm:table-cell">Applied</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.company} className="border-b last:border-b-0">
                <td className="max-w-40 truncate px-3 py-1.5 font-medium">{job.company}</td>
                <td className="hidden max-w-48 truncate px-3 py-1.5 sm:table-cell">{job.role}</td>
                <td className="px-3 py-1">
                  <StatusBadge status={job.status} />
                </td>
                <td className="hidden truncate px-3 py-1.5 text-muted-foreground lg:table-cell">{job.source}</td>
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
    <div className="grid grid-cols-2 gap-3 p-4 sm:p-6 lg:grid-cols-4">
      {boardStatuses.map((status, index) => {
        const cards = jobs.filter((job) => job.status === status);
        return (
          <div
            key={status}
            // Two columns fit on small screens; the rest show on wide ones.
            className={`flex-col rounded-xl border bg-muted/40 p-2 ${index > 1 ? "hidden lg:flex" : "flex"}`}
          >
            <div className="flex items-center gap-2 px-1.5 pt-1 pb-2.5 text-left">
              <StatusDot status={status} />
              <span className="text-sm font-medium">{STATUS_LABELS[status]}</span>
              <span className="ml-auto text-xs text-muted-foreground">{cards.length}</span>
            </div>
            <div className="grid gap-2">
              {cards.map((card) => (
                <div key={card.company} className="grid gap-0.5 rounded-lg border bg-background p-3 text-left shadow-xs">
                  <span className="truncate text-sm font-medium">{card.company}</span>
                  <span className="truncate text-sm text-muted-foreground">{card.role}</span>
                  <span className="mt-1.5 truncate text-xs text-muted-foreground">
                    {card.applied ? `${card.source} · ${card.applied}` : card.source}
                  </span>
                  {card.followUp && (
                    <span className="mt-1.5 flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                      <BellIcon className="size-3" /> Follow up {card.followUp}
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
