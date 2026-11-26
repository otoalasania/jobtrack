import { applicationSchema, type ApplicationFormInput } from "@/lib/validations/application";
import { guessStatus, type ImportTarget } from "./columns";
import { parseDate, parseSalary, parseUrl, type DayOrder } from "./values";
import type { CleanedRow } from "@/lib/ai/clean-rows";

export type ImportRow = {
  // Row number as you see it in the sheet (header is row 1).
  line: number;
  values: ApplicationFormInput;
  errors: string[];
};

const clip = (text: string, max: number) => (text.length > max ? text.slice(0, max) : text);

export function buildRows(
  headers: string[],
  rows: string[][],
  targets: ImportTarget[],
  dayOrder: DayOrder,
): ImportRow[] {
  return rows.map((cells, index) => {
    const values: ApplicationFormInput = {
      company: "",
      role: "",
      status: "applied",
      url: "",
      location: "",
      source: "",
      salaryMin: "",
      salaryMax: "",
      appliedAt: "",
      followUpAt: "",
      notes: "",
    };
    const notes: string[] = [];
    // Values we couldn't read still end up in notes, so nothing from the sheet is lost.
    const keepInNotes = (column: number, raw: string) => notes.push(`${headers[column]}: ${raw}`);

    targets.forEach((target, column) => {
      const raw = (cells[column] ?? "").trim();
      if (!raw || target === "skip") return;

      switch (target) {
        case "company":
        case "role":
        case "location":
          values[target] = clip(raw, 200);
          break;
        case "source":
          values.source = clip(raw, 100);
          break;
        case "status":
          values.status = guessStatus(raw);
          break;
        case "url": {
          const url = parseUrl(raw);
          if (url) values.url = url;
          else keepInNotes(column, raw);
          break;
        }
        case "salary": {
          const salary = parseSalary(raw);
          if (salary) {
            values.salaryMin = salary.min;
            values.salaryMax = salary.max;
          } else {
            keepInNotes(column, raw);
          }
          break;
        }
        case "appliedAt":
        case "followUpAt": {
          const date = parseDate(raw, dayOrder);
          if (date) values[target] = date;
          else keepInNotes(column, raw);
          break;
        }
        case "notes":
          notes.unshift(raw);
          break;
        case "extra":
          keepInNotes(column, raw);
          break;
      }
    });

    values.notes = clip(notes.join("\n"), 5000);

    return validateRow(values, index + 2);
  });
}

export function validateRow(values: ApplicationFormInput, line: number): ImportRow {
  const parsed = applicationSchema.safeParse(values);
  const errors = parsed.success ? [] : [...new Set(parsed.error.issues.map((issue) => issue.message))];
  return { line, values, errors };
}

// A row the AI cleaned, checked the same way as a row we mapped ourselves.
// Dates are re-read from the original text with our own parser: the AI tends to read
// 07/11 the American way, and the day order should be the same for the whole sheet.
export function rowFromCleaned(cleaned: CleanedRow, line: number, dayOrder: DayOrder): ImportRow {
  const date = (text: string | null, fallback: string | null) =>
    (text && parseDate(text, dayOrder)) ?? fallback ?? "";

  // A swapped range is still a range.
  const [salaryMin, salaryMax] =
    cleaned.salaryMin !== null && cleaned.salaryMax !== null && cleaned.salaryMin > cleaned.salaryMax
      ? [cleaned.salaryMax, cleaned.salaryMin]
      : [cleaned.salaryMin, cleaned.salaryMax];

  return validateRow(
    {
      company: clip(cleaned.company?.trim() ?? "", 200),
      role: clip(cleaned.role?.trim() ?? "", 200),
      status: cleaned.status,
      url: (cleaned.url && parseUrl(cleaned.url)) ?? "",
      location: clip(cleaned.location?.trim() ?? "", 200),
      source: clip(cleaned.source?.trim() ?? "", 100),
      salaryMin: salaryMin ?? "",
      salaryMax: salaryMax ?? "",
      appliedAt: date(cleaned.appliedAtText, cleaned.appliedAt),
      followUpAt: date(cleaned.followUpAtText, cleaned.followUpAt),
      notes: clip(cleaned.notes?.trim() ?? "", 5000),
    },
    line,
  );
}
