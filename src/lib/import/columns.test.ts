import { describe, expect, it } from "vitest";
import { guessStatus, guessTargets } from "./columns";

describe("guessTargets", () => {
  it("matches common header names", () => {
    expect(guessTargets(["Company", "Position", "Status", "Date applied", "Salary", "Notes"])).toEqual([
      "company",
      "role",
      "status",
      "appliedAt",
      "salary",
      "notes",
    ]);
  });

  it("prefers the specific match: a follow-up date is not the applied date", () => {
    expect(guessTargets(["Follow up date", "Date"])).toEqual(["followUpAt", "appliedAt"]);
  });

  it("counts a job board as the source, not the role", () => {
    expect(guessTargets(["Job board", "Job title"])).toEqual(["source", "role"]);
  });

  it("uses each field once and sends the rest to notes", () => {
    expect(guessTargets(["Company", "Employer", ""])).toEqual(["company", "extra", "skip"]);
  });

  it("takes a pulled-out link column as the job link", () => {
    expect(guessTargets(["Role", "Role (link)", "URL"])).toEqual(["role", "url", "extra"]);
  });
});

describe("guessStatus", () => {
  it.each([
    ["Offer received", "offer"],
    ["Rejected", "rejected"],
    ["Not selected", "rejected"],
    ["Phone screen", "interview"],
    ["Wishlist", "saved"],
    ["No response", "applied"],
    ["Ghosted", "applied"],
    ["???", "applied"],
  ] as const)("reads %s as %s", (input, expected) => {
    expect(guessStatus(input)).toBe(expected);
  });
});
