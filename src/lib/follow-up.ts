const DAY_MS = 24 * 60 * 60 * 1000;

// Follow-up dates are stored as UTC midnight, and `today` is your local day in the same form
// (see lib/today.ts). "soon" means within the next 3 days, so it's hard to miss.
export function followUpState(date: Date | null, todayDate: Date): "soon" | "past" | "later" | null {
  if (!date) return null;
  const today = todayDate.getTime();
  const time = date.getTime();
  if (time < today) return "past";
  if (time <= today + 3 * DAY_MS) return "soon";
  return "later";
}
