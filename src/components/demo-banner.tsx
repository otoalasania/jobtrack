"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { InfoIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export function DemoBanner() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function createAccount() {
    setPending(true);
    await authClient.signOut();
    router.push("/signup");
  }

  return (
    <div className="border-b bg-row-hover text-foreground">
      <p className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-2 px-3 sm:px-6 py-2 text-sm">
        <InfoIcon className="size-4 shrink-0 max-sm:hidden" strokeWidth={2.5} aria-hidden />
        You&apos;re in a demo with sample data. Play around, it resets after a day.
        <button
          type="button"
          onClick={createAccount}
          disabled={pending}
          className="font-semibold text-link underline underline-offset-4 hover:no-underline touch:min-h-11 disabled:opacity-60"
        >
          {pending ? "One sec…" : "Create your own account"}
        </button>
      </p>
    </div>
  );
}
