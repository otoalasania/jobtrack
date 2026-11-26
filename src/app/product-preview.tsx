import { BellIcon } from "lucide-react";
import { STATUS_LABELS, type ApplicationStatus } from "@/lib/application-status";
import { StatusDot } from "@/components/status-badge";

type PreviewCard = { company: string; role: string; meta: string; followUp?: string };

// A static picture of the board, built from the real components' styles,
// so it always matches the app and never goes stale like a screenshot would.
const columns: { status: ApplicationStatus; cards: PreviewCard[] }[] = [
  {
    status: "saved",
    cards: [
      { company: "Starling Labs", role: "Frontend Engineer", meta: "Referral" },
      { company: "Meridian Travel", role: "React Developer", meta: "LinkedIn" },
    ],
  },
  {
    status: "applied",
    cards: [
      { company: "Northwind Labs", role: "Frontend Developer", meta: "LinkedIn · Nov 23", followUp: "Nov 30" },
      { company: "Brightline", role: "React Engineer", meta: "Company website · Nov 21" },
      { company: "Cloudberry", role: "Full Stack Developer", meta: "Indeed · Nov 14" },
    ],
  },
  {
    status: "interview",
    cards: [
      { company: "Pixel & Pine", role: "UI Engineer", meta: "Referral · Nov 17", followUp: "Tomorrow" },
      { company: "Lumen Health", role: "Frontend Developer", meta: "Glassdoor · Nov 10" },
    ],
  },
  {
    status: "offer",
    cards: [{ company: "Quartzline", role: "TypeScript Developer", meta: "Recruiter · Nov 2" }],
  },
];

export function ProductPreview() {
  return (
    // Decorative: screen readers get the alt-like label instead of a fake board.
    <div
      role="img"
      aria-label="JobTrack board with applications sorted into Saved, Applied, Interview and Offer"
      className="overflow-hidden rounded-2xl border bg-background shadow-2xl shadow-black/10"
    >
      <div className="flex items-center gap-1.5 border-b bg-muted/50 px-4 py-3">
        <span className="size-2.5 rounded-full bg-red-400" />
        <span className="size-2.5 rounded-full bg-amber-400" />
        <span className="size-2.5 rounded-full bg-emerald-400" />
        <span className="mx-auto rounded-md bg-background px-10 py-0.5 text-xs text-muted-foreground">
          jobtrack · Applications
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4 sm:p-6 md:grid-cols-4">
        {columns.map((column, index) => (
          <div
            key={column.status}
            // Two columns fit on a phone; the rest show from tablets up.
            className={`flex-col rounded-xl border bg-muted/40 p-2 ${index > 1 ? "hidden md:flex" : "flex"}`}
          >
            <div className="flex items-center gap-2 px-1.5 pt-1 pb-2.5 text-left">
              <StatusDot status={column.status} />
              <span className="text-sm font-medium">{STATUS_LABELS[column.status]}</span>
              <span className="ml-auto text-xs text-muted-foreground">{column.cards.length}</span>
            </div>
            <div className="grid gap-2">
              {column.cards.map((card) => (
                <div key={card.company} className="grid gap-0.5 rounded-lg border bg-background p-3 text-left shadow-xs">
                  <span className="truncate text-sm font-medium">{card.company}</span>
                  <span className="truncate text-sm text-muted-foreground">{card.role}</span>
                  <span className="mt-1.5 truncate text-xs text-muted-foreground">{card.meta}</span>
                  {card.followUp && (
                    <span className="mt-1.5 flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                      <BellIcon className="size-3" /> Follow up {card.followUp}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
