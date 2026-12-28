import { sql } from "drizzle-orm";
import { db } from "@/db";
import { rateLimits } from "@/db/schema";

// Adds one hit and returns the count in the current window. Throws if the database fails.
// One upsert reads and writes, so concurrent requests can't both slip through.
export async function countHit(key: string, windowMs: number): Promise<number> {
  const now = new Date();
  const windowOver = sql`${rateLimits.windowStart} <= ${new Date(now.getTime() - windowMs).toISOString()}::timestamp`;

  const [row] = await db
    .insert(rateLimits)
    .values({ key, count: 1, windowStart: now })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        // A finished window starts over at 1, otherwise keep counting.
        count: sql`case when ${windowOver} then 1 else ${rateLimits.count} + 1 end`,
        windowStart: sql`case when ${windowOver} then ${now.toISOString()}::timestamp else ${rateLimits.windowStart} end`,
      },
    })
    .returning({ count: rateLimits.count });

  return row.count;
}
