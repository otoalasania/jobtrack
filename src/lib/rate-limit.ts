import { sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimits } from "@/db/schema";

const HOUR = 60 * 60 * 1000;

// How many times per hour each thing may happen.
export const LIMITS = {
  autofill: { max: 20, windowMs: HOUR },
  // An import sends the sheet in batches of 30 rows, so this is a few big imports an hour.
  cleanImport: { max: 120, windowMs: HOUR },
  demo: { max: 10, windowMs: HOUR },
} as const;

export type LimitName = keyof typeof LIMITS;

/**
 * Counts one more use and says whether it's still allowed.
 * One upsert does the read and the write, so two requests at once can't both slip through.
 */
export async function checkRateLimit(name: LimitName, who: string): Promise<boolean> {
  const { max, windowMs } = LIMITS[name];
  const now = new Date();
  const windowOver = sql`${rateLimits.windowStart} <= ${new Date(now.getTime() - windowMs).toISOString()}::timestamp`;

  try {
    const [row] = await db
      .insert(rateLimits)
      .values({ key: `${name}:${who}`, count: 1, windowStart: now })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: {
          // A finished window starts over at 1, otherwise keep counting.
          count: sql`case when ${windowOver} then 1 else ${rateLimits.count} + 1 end`,
          windowStart: sql`case when ${windowOver} then ${now.toISOString()}::timestamp else ${rateLimits.windowStart} end`,
        },
      })
      .returning({ count: rateLimits.count });

    return row.count <= max;
  } catch (error) {
    // Better to let a request through than to break the app if the counter fails.
    console.error("Rate limit check failed", error);
    return true;
  }
}

// Vercel puts the visitor's IP first in x-forwarded-for.
export function clientIp(headers: Headers) {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
}
