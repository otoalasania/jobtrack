import { STATUS_COLORS } from "@/lib/application-status";

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

type Week = { start: Date; count: number };

// Bars for applications sent per week. Plain divs, so it renders on the server with no chart library.
export function WeeklyChart({ weeks }: { weeks: Week[] }) {
  const max = Math.max(...weeks.map((week) => week.count), 1);
  const total = weeks.reduce((sum, week) => sum + week.count, 0);
  const thisWeek = weeks.at(-1)?.count ?? 0;

  return (
    <section className="rounded-xl border p-5">
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <h2 className="font-semibold">Applications per week</h2>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground tabular-nums">{thisWeek}</span> this week ·{" "}
          <span className="tabular-nums">{total}</span> in {weeks.length} weeks
        </p>
      </div>

      <div className="flex h-40 gap-2">
        {/* A tiny y axis: just the max and zero. */}
        <div className="flex w-5 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums">
          <span className="-mt-2">{max}</span>
          <span className="-mb-2">0</span>
        </div>

        <div className="relative flex-1">
          <div className="absolute inset-x-0 top-0 border-t border-dashed" />
          <ol className="relative flex h-full items-end gap-1.5 border-b">
            {weeks.map((week) => {
              const label = `Week of ${shortDate.format(week.start)}: ${week.count} ${
                week.count === 1 ? "application" : "applications"
              }`;
              const height = `${(week.count / max) * 100}%`;
              return (
                <li
                  key={week.start.toISOString()}
                  aria-label={label}
                  // The whole column is the hover target, not only the (maybe tiny) bar.
                  className="group relative flex h-full flex-1 items-end justify-center"
                >
                  <span
                    className="block w-full max-w-7 rounded-t bg-sky-500 transition-opacity group-hover:opacity-80"
                    style={{ height }}
                  />
                  <span
                    role="tooltip"
                    // Floats just above the bar it belongs to.
                    style={{ bottom: `calc(${height} + 6px)` }}
                    className="pointer-events-none absolute z-10 hidden rounded-md bg-foreground px-2 py-1 text-xs whitespace-nowrap text-background group-hover:block"
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {/* Every other week labeled (every fourth on a phone), so the dates never crowd each other. */}
      <ol className="mt-2 ml-7 flex gap-1.5 text-xs text-muted-foreground">
        {weeks.map((week, index) => {
          const fromEnd = weeks.length - 1 - index;
          return (
            <li key={week.start.toISOString()} className="flex flex-1 justify-center whitespace-nowrap">
              {fromEnd % 2 === 0 && (
                <span className={fromEnd % 4 === 0 ? undefined : "hidden sm:inline"}>
                  {shortDate.format(week.start)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

type Funnel = { sent: number; interview: number; offer: number };

// How far your applications got. Interviews that ended in a rejection still count as interviews.
export function FunnelChart({ funnel }: { funnel: Funnel }) {
  const steps = [
    { label: "Applied", value: funnel.sent, color: STATUS_COLORS.applied.dot },
    { label: "Interview", value: funnel.interview, color: STATUS_COLORS.interview.dot },
    { label: "Offer", value: funnel.offer, color: STATUS_COLORS.offer.dot },
  ];

  return (
    <section className="rounded-xl border p-5">
      <h2 className="mb-1 font-semibold">How far you got</h2>
      <p className="mb-5 text-sm text-muted-foreground">Out of every application you sent.</p>

      <ol className="grid gap-4">
        {steps.map((step) => {
          const percent = funnel.sent ? Math.round((step.value / funnel.sent) * 100) : 0;
          return (
            <li key={step.label} className="grid gap-1.5">
              <div className="flex items-baseline justify-between text-sm">
                <span>{step.label}</span>
                <span className="text-muted-foreground tabular-nums">
                  <span className="font-medium text-foreground">{step.value}</span> · {percent}%
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${step.color}`}
                  // A sliver stays visible for small non-zero values.
                  style={{ width: step.value ? `max(${percent}%, 0.5rem)` : 0 }}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
