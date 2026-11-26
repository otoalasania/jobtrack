export type DayOrder = "day-first" | "month-first";

const pad = (n: number) => String(n).padStart(2, "0");
const toInputDate = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

const numericDate = /^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/;

function isRealDate(y: number, m: number, d: number) {
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

// 03/04/2026 can mean March 4 or April 3. If any date in the column has a part
// over 12, that settles it; otherwise we fall back to day-first.
export function detectDayOrder(values: string[]): DayOrder {
  for (const value of values) {
    const match = value.trim().match(numericDate);
    if (!match) continue;
    if (Number(match[1]) > 12) return "day-first";
    if (Number(match[2]) > 12) return "month-first";
  }
  return "day-first";
}

// Returns YYYY-MM-DD, or null when the text isn't a date we understand.
export function parseDate(value: string, order: DayOrder): string | null {
  const text = value.trim();
  if (!text) return null;

  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) {
    const [y, m, d] = [Number(iso[1]), Number(iso[2]), Number(iso[3])];
    return isRealDate(y, m, d) ? toInputDate(y, m, d) : null;
  }

  const numeric = text.match(numericDate);
  if (numeric) {
    const a = Number(numeric[1]);
    const b = Number(numeric[2]);
    let y = Number(numeric[3]);
    if (y < 100) y += 2000;
    const [d, m] = order === "day-first" ? [a, b] : [b, a];
    return isRealDate(y, m, d) ? toInputDate(y, m, d) : null;
  }

  // Written-out dates like "Nov 20, 2026" or "20 November 2026".
  if (/[a-z]/i.test(text)) {
    const parsed = new Date(text);
    if (!Number.isNaN(parsed.getTime())) {
      return toInputDate(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate());
    }
  }
  return null;
}

// Reads "€50,000 - 60,000", "50k-60k", "$75k" or "60000".
export function parseSalary(value: string): { min: number; max: number } | null {
  const numbers = [...value.matchAll(/(\d[\d,.\s]*\d|\d)\s*(k)?/gi)]
    .map(([, digits, k]) => {
      let n: number;
      if (k) {
        // "62.5k" keeps its decimal, "60,000" doesn't have one.
        n = Number(digits.replace(/[,\s]/g, "")) * 1000;
      } else {
        n = Number(digits.replace(/[,.\s]/g, ""));
      }
      return Math.round(n);
    })
    .filter((n) => Number.isFinite(n) && n > 0);

  if (numbers.length === 0) return null;
  const [first, second = first] = numbers;
  return { min: Math.min(first, second), max: Math.max(first, second) };
}

// "acme.com/jobs/1" is still a link, it just needs a protocol.
export function parseUrl(value: string): string | null {
  const text = value.trim();
  if (!text) return null;
  const withProtocol = /^https?:\/\//i.test(text) ? text : `https://${text}`;
  try {
    const url = new URL(withProtocol);
    return url.hostname.includes(".") ? url.toString() : null;
  } catch {
    return null;
  }
}
