const DAY_MS = 24 * 60 * 60 * 1000;

// Follow-up dates are stored as UTC midnight, so compare against UTC midnight too.
// "soon" means within the next 3 days, so it's hard to miss.
export function followUpState(date: Date | null): "soon" | "past" | "later" | null {
  if (!date) return null;
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const time = date.getTime();
  if (time < today) return "past";
  if (time <= today + 3 * DAY_MS) return "soon";
  return "later";
}
