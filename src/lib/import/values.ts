export type DayOrder = "day-first" | "month-first";

const pad = (n: number) => String(n).padStart(2, "0");
const toInputDate = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;

const numericDate = /^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})$/;

function isRealDate(y: number, m: number, d: number) {
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

const shortDate = /^(\d{1,2})[./-](\d{1,2})\.?$/;
const monthName = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\.?\b/i;

// True for dates like 03/04/2026 or 03/04 that could be read either way round.
export function isAmbiguousDate(value: string) {
  const match = value.trim().match(numericDate) ?? value.trim().match(shortDate);
  return Boolean(match && Number(match[1]) <= 12 && Number(match[2]) <= 12);
}

// What people around the user usually write. Many Europeans run an English (US)
// browser, so the timezone says more than the language: month-first is a US habit.
export function localDayOrder(): DayOrder {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  return /^America\/(?!Sao_Paulo|Argentina|Bogota|Lima|Santiago|Caracas|Montevideo|Asuncion|La_Paz|Mexico_City)/.test(zone)
    ? "month-first"
    : "day-first";
}

// 03/04/2026 can mean March 4 or April 3. If any date in the sheet has a part
// over 12, that settles it; otherwise we go with what's usual where the user lives.
export function detectDayOrder(values: string[], fallback: DayOrder = localDayOrder()): DayOrder {
  for (const value of values) {
    const match = value.trim().match(numericDate) ?? value.trim().match(shortDate);
    if (!match) continue;
    if (Number(match[1]) > 12) return "day-first";
    if (Number(match[2]) > 12) return "month-first";
  }
  return fallback;
}

// A date without a year is almost always recent: this year, or last year if
// this year would put it more than a month in the future.
function withLikelyYear(m: number, d: number): string | null {
  const now = new Date();
  let y = now.getFullYear();
  if (Date.UTC(y, m - 1, d) > now.getTime() + 31 * 24 * 60 * 60 * 1000) y -= 1;
  return isRealDate(y, m, d) ? toInputDate(y, m, d) : null;
}

// Returns YYYY-MM-DD, or null when the text isn't a date we understand.
export function parseDate(value: string, order: DayOrder): string | null {
  // "5.11." is how many Europeans write a date without a year.
  const text = value.trim().replace(/(\d)\.$/, "$1");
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

  // "20/11" with no year.
  const short = text.match(shortDate);
  if (short) {
    const a = Number(short[1]);
    const b = Number(short[2]);
    const [d, m] = order === "day-first" ? [a, b] : [b, a];
    return withLikelyYear(m, d);
  }

  // Written-out dates like "Nov 20, 2026", "20 November 2026" or "Nov 20".
  // The browser's parser accepts almost anything ("next week" becomes Jan 1),
  // so only try it when there's a month name in the text.
  if (monthName.test(text)) {
    const hasYear = /\d{4}/.test(text);
    // Browsers read "Nov 20" as the year 2001, so parse it with a placeholder year instead.
    const parsed = new Date(hasYear ? text : `${text} 2000`);
    if (Number.isNaN(parsed.getTime())) return null;
    return hasYear
      ? toInputDate(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate())
      : withLikelyYear(parsed.getMonth() + 1, parsed.getDate());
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
