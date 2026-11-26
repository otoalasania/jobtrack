"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function DemoBanner() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  // The signup page is for logged-out people, so leave the demo first.
  async function createAccount() {
    setPending(true);
    await authClient.signOut();
    router.push("/signup");
  }

  return (
    <div className="border-b bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
      <p className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-2 px-6 py-2 text-sm">
        👋 You&apos;re in a demo with sample data. Play around, it resets after a day.
        <button
          type="button"
          onClick={createAccount}
          disabled={pending}
          className="font-medium underline underline-offset-4 disabled:opacity-60"
        >
          {pending ? "One sec…" : "Create your own account"}
        </button>
      </p>
    </div>
  );
}
