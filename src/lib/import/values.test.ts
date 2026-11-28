import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { detectDayOrder, isAmbiguousDate, parseDate, parseSalary, parseUrl } from "./values";

describe("parseDate", () => {
  beforeEach(() => {
    // Dates without a year depend on today, so pin it.
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-20T12:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  it("reads ISO dates", () => {
    expect(parseDate("2026-11-05", "day-first")).toBe("2026-11-05");
    expect(parseDate("2026-11-05T10:00:00Z", "month-first")).toBe("2026-11-05");
  });

  it("reads numeric dates in the given day order", () => {
    expect(parseDate("03/04/2026", "day-first")).toBe("2026-04-03");
    expect(parseDate("03/04/2026", "month-first")).toBe("2026-03-04");
    expect(parseDate("5.11.2026", "day-first")).toBe("2026-11-05");
  });

  it("expands two-digit years", () => {
    expect(parseDate("05-11-26", "day-first")).toBe("2026-11-05");
  });

  it("rejects dates that don't exist", () => {
    expect(parseDate("31/02/2026", "day-first")).toBeNull();
    expect(parseDate("2026-13-01", "day-first")).toBeNull();
  });

  it("gives dates without a year this year, or last year if that's too far ahead", () => {
    expect(parseDate("5.11.", "day-first")).toBe("2026-11-05");
    expect(parseDate("20/11", "day-first")).toBe("2026-11-20");
    expect(parseDate("15/02", "day-first")).toBe("2026-02-15");
    // Up to a month ahead is still this year (a planned follow-up)…
    expect(parseDate("15/12", "day-first")).toBe("2026-12-15");
    // …further than that means it was last year.
    expect(parseDate("24/12", "day-first")).toBe("2025-12-24");
  });

  it("reads written-out dates", () => {
    expect(parseDate("Nov 20, 2026", "day-first")).toBe("2026-11-20");
    expect(parseDate("20 November 2026", "month-first")).toBe("2026-11-20");
    expect(parseDate("Nov 3", "day-first")).toBe("2026-11-03");
  });

  it("returns null for text that isn't a date", () => {
    expect(parseDate("", "day-first")).toBeNull();
    expect(parseDate("next week", "day-first")).toBeNull();
    expect(parseDate("Remote", "day-first")).toBeNull();
    expect(parseDate("Phase 2", "day-first")).toBeNull();
  });
});

describe("detectDayOrder", () => {
  it("settles it from any date with a part over 12", () => {
    expect(detectDayOrder(["03/04/2026", "25/04/2026"], "month-first")).toBe("day-first");
    expect(detectDayOrder(["03/04/2026", "04/25/2026"], "day-first")).toBe("month-first");
  });

  it("falls back when every date could go either way", () => {
    expect(detectDayOrder(["03/04/2026", "05/06/2026"], "month-first")).toBe("month-first");
    expect(detectDayOrder([], "day-first")).toBe("day-first");
  });
});

describe("isAmbiguousDate", () => {
  it("is true only when both parts could be a month", () => {
    expect(isAmbiguousDate("03/04/2026")).toBe(true);
    expect(isAmbiguousDate("13/04/2026")).toBe(false);
    expect(isAmbiguousDate("2026-04-03")).toBe(false);
  });
});

describe("parseSalary", () => {
  it.each([
    ["60000", { min: 60000, max: 60000 }],
    ["€50,000 - 60,000", { min: 50000, max: 60000 }],
    ["50k-60k", { min: 50000, max: 60000 }],
    ["$75k", { min: 75000, max: 75000 }],
    ["62.5k", { min: 62500, max: 62500 }],
    ["70 000 – 55 000", { min: 55000, max: 70000 }],
  ])("reads %s", (input, expected) => {
    expect(parseSalary(input)).toEqual(expected);
  });

  it("returns null without numbers", () => {
    expect(parseSalary("competitive")).toBeNull();
  });
});

describe("parseUrl", () => {
  it("adds a missing protocol", () => {
    expect(parseUrl("acme.com/jobs/1")).toBe("https://acme.com/jobs/1");
  });

  it("keeps full links", () => {
    expect(parseUrl("http://acme.com/a?b=1")).toBe("http://acme.com/a?b=1");
  });

  it("rejects words that aren't links", () => {
    expect(parseUrl("LinkedIn")).toBeNull();
    expect(parseUrl("")).toBeNull();
  });
});
