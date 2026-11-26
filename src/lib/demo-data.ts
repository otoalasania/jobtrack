import type { ApplicationStatus } from "@/lib/application-status";

// Demo accounts are throwaway users with this email domain, deleted after a day.
export const DEMO_EMAIL_DOMAIN = "demo.jobtrack.app";

export function isDemoEmail(email: string) {
  return email.endsWith(`@${DEMO_EMAIL_DOMAIN}`);
}

type DemoJob = {
  company: string;
  role: string;
  source: string;
  location: string;
  salary?: [number, number];
  // Days ago you sent it; null for jobs still only saved.
  appliedDaysAgo: number | null;
  // Where it ended up. Every step before it is added to the history too.
  status: ApplicationStatus;
  followUpInDays?: number;
  notes?: string;
};

// Made-up companies, so the demo never looks like real data about anyone.
const DEMO_JOBS: DemoJob[] = [
  { company: "Northwind Labs", role: "Frontend Developer", source: "LinkedIn", location: "Remote", salary: [55000, 65000], appliedDaysAgo: 3, status: "applied", followUpInDays: 4 },
  { company: "Brightline", role: "React Engineer", source: "Company website", location: "Berlin", salary: [60000, 72000], appliedDaysAgo: 5, status: "applied", followUpInDays: 2 },
  { company: "Pixel & Pine", role: "UI Engineer", source: "Referral", location: "Remote", appliedDaysAgo: 9, status: "interview", followUpInDays: 1, notes: "Second round with the design lead on Thursday." },
  { company: "Cloudberry", role: "Full Stack Developer", source: "Indeed", location: "Amsterdam", salary: [58000, 70000], appliedDaysAgo: 12, status: "applied" },
  { company: "Orbit Analytics", role: "Junior Data Engineer", source: "LinkedIn", location: "Hybrid · Madrid", appliedDaysAgo: 14, status: "rejected" },
  { company: "Lumen Health", role: "Frontend Developer", source: "Glassdoor", location: "Remote", salary: [50000, 60000], appliedDaysAgo: 16, status: "interview", notes: "Take-home task: build a small booking form." },
  { company: "Fernway", role: "Software Engineer", source: "LinkedIn", location: "London", appliedDaysAgo: 18, status: "applied" },
  { company: "Tidepool Studio", role: "Web Developer", source: "Job fair", location: "Lisbon", salary: [38000, 45000], appliedDaysAgo: 21, status: "rejected" },
  { company: "Quartzline", role: "TypeScript Developer", source: "Recruiter", location: "Remote", salary: [62000, 75000], appliedDaysAgo: 24, status: "offer", notes: "Offer: 70k + 25 days off. Answer by Friday." },
  { company: "Mapleworks", role: "Frontend Engineer", source: "Company website", location: "Hybrid · Berlin", appliedDaysAgo: 27, status: "rejected" },
  { company: "Harbor & Co", role: "React Native Developer", source: "LinkedIn", location: "Remote", appliedDaysAgo: 30, status: "applied" },
  { company: "Sunmesa", role: "Product Engineer", source: "Referral", location: "Barcelona", salary: [48000, 56000], appliedDaysAgo: 33, status: "interview" },
  { company: "Kestrel Systems", role: "Junior Developer", source: "Indeed", location: "Remote", appliedDaysAgo: 36, status: "rejected" },
  { company: "Vantage Grid", role: "Frontend Developer", source: "LinkedIn", location: "Paris", appliedDaysAgo: 38, status: "rejected" },
  { company: "Copperleaf", role: "Web Engineer", source: "Glassdoor", location: "Remote", salary: [52000, 60000], appliedDaysAgo: 41, status: "applied" },
  { company: "Atlas Robotics", role: "Software Developer", source: "Job fair", location: "Munich", appliedDaysAgo: 45, status: "rejected" },
  { company: "Greenfield AI", role: "Frontend Developer", source: "LinkedIn", location: "Remote", appliedDaysAgo: 48, status: "rejected" },
  { company: "Riverstone", role: "UI Developer", source: "Company website", location: "Vienna", appliedDaysAgo: 52, status: "applied" },
  { company: "Nimbus Pay", role: "React Developer", source: "Recruiter", location: "Hybrid · Dublin", salary: [55000, 68000], appliedDaysAgo: 56, status: "rejected", notes: "Nice team, but they wanted more backend experience." },
  { company: "Saltmarsh", role: "Frontend Developer", source: "Indeed", location: "Remote", appliedDaysAgo: 60, status: "rejected" },
  { company: "Bluebird Media", role: "Web Developer", source: "LinkedIn", location: "Remote", appliedDaysAgo: 63, status: "applied" },
  { company: "Ironwood", role: "Junior Frontend Developer", source: "LinkedIn", location: "Prague", appliedDaysAgo: 67, status: "rejected" },
  { company: "Starling Labs", role: "Frontend Engineer", source: "Referral", location: "Remote", appliedDaysAgo: null, status: "saved", notes: "Ask Ana about the team before applying." },
  { company: "Meridian Travel", role: "React Developer", source: "LinkedIn", location: "Remote", salary: [50000, 62000], appliedDaysAgo: null, status: "saved" },
  { company: "Hollow Oak Games", role: "UI Programmer", source: "Company website", location: "Stockholm", appliedDaysAgo: null, status: "saved" },
];

const DAY = 24 * 60 * 60 * 1000;

// The steps an application goes through to reach its final status.
function pathTo(status: ApplicationStatus): ApplicationStatus[] {
  switch (status) {
    case "saved":
      return ["saved"];
    case "applied":
      return ["applied"];
    case "interview":
      return ["applied", "interview"];
    case "offer":
      return ["applied", "interview", "offer"];
    case "rejected":
      return ["applied", "rejected"];
  }
}

function utcMidnight(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function buildDemoApplications(now = new Date()) {
  return DEMO_JOBS.map((job, index) => {
    const appliedAt = job.appliedDaysAgo === null ? null : new Date(now.getTime() - job.appliedDaysAgo * DAY);
    const createdAt = new Date((appliedAt ?? now).getTime() - (index % 3) * DAY - DAY);

    // Spread the later steps over the days after applying, never past today.
    const steps = pathTo(job.status);
    const history = steps.map((status, step) => {
      const base = appliedAt ?? createdAt;
      const offset = step === 0 ? 0 : Math.min(step * 7 + (index % 4), job.appliedDaysAgo ?? 0);
      return { status, changedAt: new Date(Math.min(base.getTime() + offset * DAY, now.getTime())) };
    });

    return {
      application: {
        company: job.company,
        role: job.role,
        status: job.status,
        source: job.source,
        location: job.location,
        salaryMin: job.salary?.[0] ?? null,
        salaryMax: job.salary?.[1] ?? null,
        notes: job.notes ?? null,
        // Dates are stored as UTC midnight, the same as the form saves them.
        appliedAt: appliedAt && utcMidnight(appliedAt),
        followUpAt:
          job.followUpInDays === undefined ? null : utcMidnight(new Date(now.getTime() + job.followUpInDays * DAY)),
        createdAt,
        updatedAt: history.at(-1)!.changedAt,
      },
      history,
    };
  });
}
