import { applicationSchema, type ApplicationFormInput } from "@/lib/validations/application";
import { guessStatus, type ImportTarget } from "./columns";
import { parseDate, parseSalary, parseUrl, type DayOrder } from "./values";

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

    const parsed = applicationSchema.safeParse(values);
    const errors = parsed.success ? [] : [...new Set(parsed.error.issues.map((issue) => issue.message))];

    return { line: index + 2, values, errors };
  });
}
