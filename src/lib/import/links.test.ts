import { describe, expect, it } from "vitest";
import { tableFromCells, unwrapLink } from "./links";

describe("unwrapLink", () => {
  it("unwraps Google redirect links", () => {
    expect(unwrapLink("https://www.google.com/url?q=https://acme.com/job&sa=D")).toBe("https://acme.com/job");
  });

  it("leaves other links alone", () => {
    expect(unwrapLink("https://acme.com/job")).toBe("https://acme.com/job");
    expect(unwrapLink("not a url")).toBe("not a url");
  });
});

describe("tableFromCells", () => {
  const cell = (text: string, link: string | null = null) => ({ text, link });

  it("needs a header row and at least one data row", () => {
    expect(tableFromCells([[cell("Company")]])).toBeNull();
  });

  it("puts the link in place of label text like 'Apply'", () => {
    const table = tableFromCells([
      [cell("Company"), cell("Link")],
      [cell("Acme"), cell("Apply", "https://acme.com/job")],
    ]);
    // "(link)" tells the column guesser this is the job link.
    expect(table).toEqual({ headers: ["Company", "Link (link)"], rows: [["Acme", "https://acme.com/job"]] });
  });

  it("keeps real text and adds the link in a new column next to it", () => {
    const table = tableFromCells([
      [cell("Role"), cell("Company")],
      [cell("Frontend Engineer", "https://acme.com/job"), cell("Acme")],
    ]);
    expect(table?.headers).toEqual(["Role", "Role link", "Company"]);
    expect(table?.rows).toEqual([["Frontend Engineer", "https://acme.com/job", "Acme"]]);
  });
});
