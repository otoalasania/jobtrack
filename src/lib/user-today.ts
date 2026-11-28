import { cookies } from "next/headers";
import { TIME_ZONE_COOKIE, todayIn } from "@/lib/today";

// Today for the person making this request, from the time zone cookie their browser set.
export async function userToday() {
  const timeZone = (await cookies()).get(TIME_ZONE_COOKIE)?.value;
  return todayIn(timeZone);
}
