import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  // `next dev` moves to another port when 3000 is busy, so trust any local port in dev.
  trustedOrigins: process.env.NODE_ENV === "development" ? ["http://localhost:*"] : [],
  emailAndPassword: {
    enabled: true,
  },
  plugins: [nextCookies()],
});
