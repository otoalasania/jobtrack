import type { ApplicationStatus } from "@/lib/application-status";

// The client sends rows in small chunks, so one request stays well under the body size limit.
export const MAX_IMPORT_CHUNK = 100;
export const MAX_IMPORT_ROWS = 1000;
// Rows go to the AI in small batches so each answer stays fast and reliable.
export const CLEAN_BATCH_SIZE = 30;

export const IMPORT_TARGETS = {
  company: "Company",
  role: "Role",
  status: "Status",
  url: "Job link",
  location: "Location",
  source: "Source",
  salary: "Salary",
  appliedAt: "Applied on",
  followUpAt: "Follow up on",
  notes: "Notes",
  extra: "Add to notes",
  skip: "Don't import",
} as const;

export type ImportTarget = keyof typeof IMPORT_TARGETS;

// Checked in order, so more specific names ("job link", "follow up date") win over generic ones.
const headerHints: [Exclude<ImportTarget, "extra" | "skip">, RegExp][] = [
  ["followUpAt", /follow/],
  ["url", /url|link|website|posting/],
  ["status", /status|stage|state|result|outcome|response/],
  // Before role and location, so "Job board" or "Where found" count as a source.
  ["source", /source|channel|platform|found|via|referr|board|origin/],
  ["company", /company|employer|organi[sz]ation|firm|business/],
  ["role", /role|position|title|job/],
  ["location", /location|city|country|place|remote|office/],
  ["salary", /salary|pay|compensation|comp\b|wage|rate/],
  ["appliedAt", /applied|date/],
  ["notes", /note|comment|description|details|info/],
];

// Each field can only come from one column; anything else goes to notes.
export function guessTargets(headers: string[]): ImportTarget[] {
  const used = new Set<ImportTarget>();
  // Links pulled out of pasted cells are the best bet for the job link.
  const linkColumn = headers.findIndex((header) => header.endsWith("(link)"));
  if (linkColumn !== -1) used.add("url");

  return headers.map((header, index) => {
    if (index === linkColumn) return "url";
    const name = header.toLowerCase().trim();
    if (!name) return "skip";

    for (const [target, pattern] of headerHints) {
      if (!used.has(target) && pattern.test(name)) {
        used.add(target);
        return target;
      }
    }
    return "extra";
  });
}

// Order matters: "no response" must not match "no" as a rejection.
const statusHints: [ApplicationStatus, RegExp][] = [
  ["offer", /offer|accepted|hired/],
  ["rejected", /reject|declin|not selected|unsuccessful|closed|turned down|denied/],
  ["interview", /interview|screen|call|onsite|on-site|technical|assessment|test|final/],
  ["saved", /saved|wish|to apply|interest|todo|to-do|draft|bookmark/],
  ["applied", /appl|sent|submit|waiting|pending|no response|ghost/],
];

// Anything we can't read counts as "applied": it's on the sheet because you applied.
export function guessStatus(value: string): ApplicationStatus {
  const text = value.toLowerCase().trim();
  for (const [status, pattern] of statusHints) {
    if (pattern.test(text)) return status;
  }
  return "applied";
}
