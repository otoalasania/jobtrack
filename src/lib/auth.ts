import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import { resetPasswordEmail, sendEmail } from "@/lib/email";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  // `next dev` moves to another port when 3000 is busy, so trust any local port in dev.
  trustedOrigins: process.env.NODE_ENV === "development" ? ["http://localhost:*"] : [],
  emailAndPassword: {
    enabled: true,
    // Log out every other device once the password changes.
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({ to: user.email, ...resetPasswordEmail(user.name, url) });
    },
  },
  user: {
    // For "Delete account" in settings. It asks for the password, and the
    // database cascades the delete to sessions, applications and history.
    deleteUser: { enabled: true },
  },
  plugins: [nextCookies()],
});
