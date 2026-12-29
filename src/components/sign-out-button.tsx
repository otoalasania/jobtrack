"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOutIcon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleSignOut() {
    setPending(true);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <Button variant="outline" className="max-lg:w-10 max-lg:px-0 touch:max-lg:w-11" onClick={handleSignOut} disabled={pending} aria-label="Sign out">
      <LogOutIcon />
      <span className="hidden lg:inline">{pending ? "Signing out…" : "Sign out"}</span>
    </Button>
  );
}
