import Papa from "papaparse";
import { tableFromCells, unwrapLink, type Cell, type Table } from "./links";

const DAY_MS = 24 * 60 * 60 * 1000;

// Excel stores dates as local midnight, which can land a few hours off UTC midnight.
// Rounding to the nearest day gives back the date you see in the sheet.
function toInputDate(date: Date) {
  return new Date(Math.round(date.getTime() / DAY_MS) * DAY_MS).toISOString().slice(0, 10);
}

async function readExcel(file: File): Promise<Table | null> {
  // Loaded only when someone picks an Excel file, so the page itself stays light.
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(await file.arrayBuffer(), { cellDates: true, UTC: true });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet?.["!ref"]) return null;

  const range = XLSX.utils.decode_range(sheet["!ref"]);
  const grid: Cell[][] = [];

  for (let r = range.s.r; r <= range.e.r; r++) {
    const row: Cell[] = [];
    for (let c = range.s.c; c <= range.e.c; c++) {
      const cell = sheet[XLSX.utils.encode_cell({ r, c })];
      if (!cell) {
        row.push({ text: "", link: null });
        continue;
      }
      const text =
        cell.t === "d" && cell.v instanceof Date
          ? toInputDate(cell.v)
          : String(cell.w ?? cell.v ?? "").trim();
      const target = cell.l?.Target;
      row.push({ text, link: target && /^https?:/i.test(target) ? unwrapLink(target) : null });
    }
    grid.push(row);
  }

  return tableFromCells(grid);
}

export async function readSpreadsheetFile(file: File): Promise<Table | null> {
  if (/\.xlsx?$/i.test(file.name)) return readExcel(file);

  const { data } = Papa.parse<string[]>((await file.text()).trim(), { skipEmptyLines: "greedy" });
  const [headers, ...rows] = data;
  return headers ? { headers, rows } : null;
}
