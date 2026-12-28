import { countHit } from "@/lib/data/rate-limits";
import { isDemoEmail } from "@/lib/demo-data";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
// Longer than any demo account lives, so it's a total and not a refill.
const DEMO_LIFETIME = 365 * DAY;

// How many times each thing may happen in its time window.
export const LIMITS = {
  autofill: { max: 20, windowMs: HOUR },
  // An import sends the sheet in batches of 30 rows, so this is a few big imports an hour.
  cleanImport: { max: 120, windowMs: HOUR },
  demoAutofill: { max: 3, windowMs: DEMO_LIFETIME },
  demoCleanImport: { max: 5, windowMs: DEMO_LIFETIME },
  demo: { max: 3, windowMs: HOUR },
} as const;

export type LimitName = keyof typeof LIMITS;

// Counts one more use and says whether it's still allowed. AI uses the stricter checks below.
export async function checkRateLimit(name: LimitName, who: string): Promise<boolean> {
  const { max, windowMs } = LIMITS[name];
  try {
    return (await countHit(`${name}:${who}`, windowMs)) <= max;
  } catch (error) {
    // Better to let a request through than to break the app if the counter fails.
    console.error("Rate limit check failed", error);
    return true;
  }
}

const DEFAULT_AI_DAILY_LIMIT = 200;

// 0 turns AI off. Anything that isn't a whole number falls back to the default.
export function aiDailyLimit() {
  const value = process.env.AI_DAILY_LIMIT?.trim() ?? "";
  return /^\d+$/.test(value) ? Number(value) : DEFAULT_AI_DAILY_LIMIT;
}

// The message is shown to the user.
export class AiLimitError extends Error {
  name = "AiLimitError";
}

// AI costs money, so these checks fail closed: no working counter, no AI call.
async function requireAiLimit(key: string, max: number, windowMs: number, message: string) {
  let count: number;
  try {
    count = await countHit(key, windowMs);
  } catch (error) {
    console.error("AI limit check failed, blocking the call", error);
    throw new AiLimitError("AI is unavailable right now. Please try again in a few minutes.");
  }
  if (count > max) throw new AiLimitError(message);
}

const AI_LIMIT_MESSAGES = {
  autofill: "You've used autofill a lot this hour. Try again later or fill it in by hand.",
  cleanImport: "AI has read a lot of rows for you this hour.",
  demoAutofill: `The demo includes ${LIMITS.demoAutofill.max} autofills and you've used them all. Fill it in by hand, or create a free account.`,
  demoCleanImport: "You've used all the AI import cleaning included in the demo. A free account gets more.",
};

type AiUser = { id: string; email: string };

export async function requireUserAiLimit(feature: "autofill" | "cleanImport", user: AiUser) {
  const demoName = feature === "autofill" ? "demoAutofill" : "demoCleanImport";
  const name = isDemoEmail(user.email) ? demoName : feature;
  const { max, windowMs } = LIMITS[name];
  await requireAiLimit(`${name}:${user.id}`, max, windowMs, AI_LIMIT_MESSAGES[name]);
}

// One counter for the whole app. Call it once per request to the AI provider.
export async function requireDailyAiLimit() {
  await requireAiLimit("aiDaily:app", aiDailyLimit(), DAY, "JobTrack has used all its AI for today. Please try again tomorrow.");
}

// Vercel puts the visitor's IP first in x-forwarded-for.
export function clientIp(headers: Headers) {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}
