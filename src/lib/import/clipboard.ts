import { tableFromCells, unwrapLink, type Table } from "./links";

// Copying cells from Google Sheets or Excel also puts an HTML table on the clipboard.
// Unlike the plain text (or a CSV export), it keeps the links behind cell text.
export function parseClipboardTable(html: string): Table | null {
  const doc = new DOMParser().parseFromString(html, "text/html");

  const grid = [...doc.querySelectorAll("tr")].map((row) =>
    [...row.querySelectorAll("td, th")].map((cell) => {
      const href = cell.querySelector("a[href]")?.getAttribute("href");
      return {
        text: (cell.textContent ?? "").replace(/\s+/g, " ").trim(),
        link: href && /^https?:/i.test(href) ? unwrapLink(href) : null,
      };
    }),
  );

  return tableFromCells(grid);
}
