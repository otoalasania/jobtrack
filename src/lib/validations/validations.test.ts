import { describe, expect, it } from "vitest";
import { applicationSchema } from "./application";
import { filtersToParams, parseApplicationFilters } from "./application-filters";

describe("applicationSchema", () => {
  it("needs a company and a role", () => {
    const result = applicationSchema.safeParse({ company: " ", role: "" });
    expect(result.success).toBe(false);
  });

  it("trims text, drops empty fields and defaults the status", () => {
    const result = applicationSchema.parse({ company: "  Acme ", role: "Dev", location: "", salaryMin: "" });
    expect(result).toMatchObject({ company: "Acme", role: "Dev", status: "saved" });
    expect(result.location).toBeUndefined();
    expect(result.salaryMin).toBeUndefined();
  });

  it("reads numbers and dates from form strings", () => {
    const result = applicationSchema.parse({
      company: "Acme",
      role: "Dev",
      salaryMin: "50000",
      salaryMax: "60000",
      appliedAt: "2026-11-05",
    });
    expect(result.salaryMax).toBe(60000);
    expect(result.appliedAt?.toISOString()).toBe("2026-11-05T00:00:00.000Z");
  });

  it("refuses a max salary below the min", () => {
    const result = applicationSchema.safeParse({ company: "Acme", role: "Dev", salaryMin: 60000, salaryMax: 50000 });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["salaryMax"]);
  });

  it("refuses an unknown status and a bad link", () => {
    expect(applicationSchema.safeParse({ company: "A", role: "B", status: "hired" }).success).toBe(false);
    expect(applicationSchema.safeParse({ company: "A", role: "B", url: "nope" }).success).toBe(false);
  });
});

describe("parseApplicationFilters", () => {
  it("uses defaults for an empty URL", () => {
    expect(parseApplicationFilters({})).toMatchObject({ page: 1, view: "table", sort: "applied" });
  });

  it("takes the first of repeated params", () => {
    expect(parseApplicationFilters({ q: ["acme", "other"] }).q).toBe("acme");
  });

  it("round-trips through URL params", () => {
    const filters = parseApplicationFilters({ q: "acme", status: "interview", page: "2" });
    const again = parseApplicationFilters(Object.fromEntries(filtersToParams(filters)));
    expect(again).toEqual(filters);
  });
});
