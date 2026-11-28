import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { todayIn } from "./today";
import { followUpState } from "./follow-up";

describe("todayIn", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // 18:00 UTC on Nov 28.
    vi.setSystemTime(new Date("2026-11-28T18:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("gives the local day as midnight UTC", () => {
    expect(todayIn("UTC").toISOString()).toBe("2026-11-28T00:00:00.000Z");
    expect(todayIn("America/Los_Angeles").toISOString()).toBe("2026-11-28T00:00:00.000Z");
    // UTC+14 is already on the next day.
    expect(todayIn("Pacific/Kiritimati").toISOString()).toBe("2026-11-29T00:00:00.000Z");
  });

  it("falls back to UTC for a missing or unknown zone", () => {
    expect(todayIn(undefined).toISOString()).toBe("2026-11-28T00:00:00.000Z");
    expect(todayIn("Not/AZone").toISOString()).toBe("2026-11-28T00:00:00.000Z");
  });
});

describe("followUpState", () => {
  const today = new Date("2026-11-28T00:00:00Z");
  const day = (iso: string) => new Date(`${iso}T00:00:00Z`);

  it("sorts follow-ups into past, soon and later", () => {
    expect(followUpState(null, today)).toBeNull();
    expect(followUpState(day("2026-11-27"), today)).toBe("past");
    expect(followUpState(day("2026-11-28"), today)).toBe("soon");
    expect(followUpState(day("2026-12-01"), today)).toBe("soon");
    expect(followUpState(day("2026-12-02"), today)).toBe("later");
  });
});
