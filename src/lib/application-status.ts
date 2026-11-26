export const APPLICATION_STATUSES = [
  "saved",
  "applied",
  "interview",
  "offer",
  "rejected",
] as const;

export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  saved: "Saved",
  applied: "Applied",
  interview: "Interview",
  offer: "Offer",
  rejected: "Rejected",
};

// One color per status, used by badges, the status picker and the dashboard chart.
export const STATUS_COLORS: Record<ApplicationStatus, { dot: string; badge: string }> = {
  saved: {
    dot: "bg-zinc-400",
    badge: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
  applied: {
    dot: "bg-sky-500",
    badge: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  },
  interview: {
    dot: "bg-amber-500",
    badge: "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
  },
  offer: {
    dot: "bg-emerald-500",
    badge: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  rejected: {
    dot: "bg-red-400",
    badge: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  },
};

export const STATUS_HINTS: Record<ApplicationStatus, string> = {
  saved: "Not applied yet",
  applied: "Waiting to hear back",
  interview: "In the interview process",
  offer: "You got an offer",
  rejected: "Didn't work out",
};
