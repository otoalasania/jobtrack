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
// The colors live in globals.css; text on them is always black.
export const STATUS_COLORS: Record<ApplicationStatus, { dot: string; badge: string }> = {
  saved: { dot: "bg-status-saved", badge: "bg-status-saved text-status-foreground" },
  applied: { dot: "bg-status-applied", badge: "bg-status-applied text-status-foreground" },
  interview: { dot: "bg-status-interview", badge: "bg-status-interview text-status-foreground" },
  offer: { dot: "bg-status-offer", badge: "bg-status-offer text-status-foreground" },
  rejected: { dot: "bg-status-rejected", badge: "bg-status-rejected text-status-foreground" },
};

export const STATUS_HINTS: Record<ApplicationStatus, string> = {
  saved: "Not applied yet",
  applied: "Waiting to hear back",
  interview: "In the interview process",
  offer: "You got an offer",
  rejected: "Didn't work out",
};
