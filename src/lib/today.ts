// Dates you pick (applied, follow-up) are calendar days, stored as midnight UTC.
// "Today" has to be the same kind of value, but for the day it is where you are:
// at 11pm in New York it's already tomorrow in UTC.
export const TIME_ZONE_COOKIE = "tz";

export function todayIn(timeZone: string | undefined): Date {
  const now = new Date();
  try {
    // en-CA formats as YYYY-MM-DD.
    const day = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
    return new Date(`${day}T00:00:00.000Z`);
  } catch {
    // Unknown or missing zone: fall back to UTC.
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  }
}

// Saves the browser's time zone in a cookie so the server knows it too. Runs before the page loads.
export const timeZoneScript = `document.cookie = "${TIME_ZONE_COOKIE}=" + encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone) + "; path=/; max-age=31536000; samesite=lax";`;
