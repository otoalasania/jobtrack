"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DEMO_EMAIL_DOMAIN } from "@/lib/demo-data";
import { deleteOldDemoUsers, seedDemoAccount } from "@/lib/data/demo";

// Creates a fresh throwaway account full of sample data and logs you into it,
// so every visitor gets their own demo and can't mess up anyone else's.
export async function startDemo() {
  const id = crypto.randomUUID();

  try {
    // Housekeeping first, so old demos never pile up.
    await deleteOldDemoUsers();

    // nextCookies() in the auth config sets the session cookie for us.
    const { user } = await auth.api.signUpEmail({
      body: {
        name: "Demo user",
        email: `demo-${id}@${DEMO_EMAIL_DOMAIN}`,
        // Nobody ever types this; the session cookie is the only way in.
        password: crypto.randomUUID(),
      },
      headers: await headers(),
    });

    await seedDemoAccount(user.id);
  } catch (error) {
    console.error("startDemo failed", error);
    redirect("/?demo=failed");
  }

  redirect("/dashboard");
}
