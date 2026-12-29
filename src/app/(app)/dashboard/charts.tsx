import { STATUS_COLORS } from "@/lib/application-status";
import { TitleBar } from "@/components/ui/title-bar";

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

type Week = { start: Date; count: number };

export function WeeklyChart({ weeks }: { weeks: Week[] }) {
  const max = Math.max(...weeks.map((week) => week.count), 1);
  const total = weeks.reduce((sum, week) => sum + week.count, 0);
  const thisWeek = weeks.at(-1)?.count ?? 0;

  return (
    <section className="border bg-card text-card-foreground shadow-window">
      <TitleBar>
        <h2>Applications per week</h2>
      </TitleBar>
      <div className="p-4 sm:p-5">
        <p className="mb-8 text-sm text-muted-foreground">
          <span className="font-semibold text-card-foreground tabular-nums">{thisWeek}</span> this week ·{" "}
          <span className="tabular-nums">{total}</span> in {weeks.length} weeks
        </p>

      <div className="flex h-40 gap-2">
        <div className="flex w-5 flex-col justify-between text-right text-xs text-muted-foreground tabular-nums">
          <span className="-mt-2">{max}</span>
          <span className="-mb-2">0</span>
        </div>

        <div className="relative flex-1">
          <div className="absolute inset-x-0 top-0 border-t border-dashed border-border/40" />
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
                  className="group relative flex h-full flex-1 items-end justify-center"
                >
                  <span
                    className="block w-full max-w-8 bg-chart-1 group-hover:opacity-75"
                    style={{ height }}
                  />
                  <span
                    role="tooltip"
                    style={{ bottom: `calc(${height} + 6px)` }}
                    className="pointer-events-none absolute z-10 hidden border bg-popover px-2 py-1 text-xs whitespace-nowrap text-popover-foreground shadow-button group-hover:block"
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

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
      </div>
    </section>
  );
}

type Funnel = { sent: number; interview: number; offer: number };

export function FunnelChart({ funnel }: { funnel: Funnel }) {
  const steps = [
    { label: "Applied", value: funnel.sent, color: STATUS_COLORS.applied.dot },
    { label: "Interview", value: funnel.interview, color: STATUS_COLORS.interview.dot },
    { label: "Offer", value: funnel.offer, color: STATUS_COLORS.offer.dot },
  ];

  return (
    <section className="border bg-card text-card-foreground shadow-window">
      <TitleBar>
        <h2>How far you got</h2>
      </TitleBar>
      <div className="p-4 sm:p-5">
        <p className="mb-5 text-sm text-muted-foreground">Out of every application you sent.</p>

        <ol className="grid gap-3">
          {steps.map((step) => {
            const percent = funnel.sent ? Math.round((step.value / funnel.sent) * 100) : 0;
            return (
              <BarRow key={step.label} label={step.label} color={step.color} percent={percent} empty={step.value === 0}>
                {step.value} · {percent}%
              </BarRow>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

type BarRowProps = {
  label: React.ReactNode;
  color: string;
  percent: number;
  empty: boolean;
  children: React.ReactNode;
};

export function BarRow({ label, color, percent, empty, children }: BarRowProps) {
  return (
    <li className="grid min-h-8 grid-cols-[5.5rem_1fr_5.5rem] items-center gap-3 text-sm">
      <span>{label}</span>
      <span className="h-6 border bg-muted">
        {!empty && (
          <span
            className={`block h-full ${percent < 100 ? "border-r border-status-foreground" : ""} ${color}`}
            style={{ width: `max(${percent}%, 0.5rem)` }}
          />
        )}
      </span>
      <span className="text-right font-semibold tabular-nums">{children}</span>
    </li>
  );
}
