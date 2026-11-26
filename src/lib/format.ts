const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const dateTimeFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });
const numberFormat = new Intl.NumberFormat("en-US");

export function formatDate(date: Date | null) {
  return date ? dateFormat.format(date) : null;
}

export function formatDateTime(date: Date) {
  return dateTimeFormat.format(date);
}

export function formatSalary(min: number | null, max: number | null) {
  if (min !== null && min === max) return numberFormat.format(min);
  if (min !== null && max !== null) return `${numberFormat.format(min)} – ${numberFormat.format(max)}`;
  if (min !== null) return `From ${numberFormat.format(min)}`;
  if (max !== null) return `Up to ${numberFormat.format(max)}`;
  return null;
}

export function toDateInputValue(date: Date | null) {
  return date ? date.toISOString().slice(0, 10) : "";
}

// Today in the user's own timezone, not UTC, so late evenings don't jump a day ahead.
export function todayInputValue() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}
