export type Table = { headers: string[]; rows: string[][] };
export type Cell = { text: string; link: string | null };

// Cell text that is only there to be clicked, not real data.
const genericLinkText =
  /^(|link|links|apply|apply here|url|here|view|open|posting|job|job link|job posting|click( here)?|see (job|posting)|🔗|https?:\/\/\S+)$/i;

// Google sometimes wraps links as google.com/url?q=<real link>.
export function unwrapLink(href: string) {
  try {
    const url = new URL(href);
    if (url.hostname.endsWith("google.com") && url.pathname === "/url") {
      return url.searchParams.get("q") ?? href;
    }
    return href;
  } catch {
    return href;
  }
}

// Turns a grid of cells (text + optional link) into a plain table, keeping links
// that would otherwise be lost: in place of label text like "Apply", or in a new
// column next to meaningful text like a role name.
export function tableFromCells(grid: Cell[][]): Table | null {
  if (grid.length < 2) return null;

  const [headerCells, ...bodyCells] = grid;
  const headers = headerCells.map((cell) => cell.text);
  const body = bodyCells.map((row) => headers.map((_, i) => row[i]?.text ?? ""));

  // Walk right to left so inserting columns doesn't shift the ones still to visit.
  for (let column = headers.length - 1; column >= 0; column--) {
    const links = bodyCells.map((row) => row[column]?.link ?? null);
    if (!links.some(Boolean)) continue;

    const linkedTexts = bodyCells.filter((row) => row[column]?.link).map((row) => row[column].text);
    const isLabel = linkedTexts.every((text) => genericLinkText.test(text));
    const name = headers[column] || "Column";

    if (isLabel) {
      headers[column] = `${name} (link)`;
      body.forEach((row, i) => (row[column] = links[i] ?? row[column]));
    } else {
      headers.splice(column + 1, 0, `${name} link`);
      body.forEach((row, i) => row.splice(column + 1, 0, links[i] ?? ""));
    }
  }

  return { headers, rows: body.filter((row) => row.some((value) => value.trim())) };
}
