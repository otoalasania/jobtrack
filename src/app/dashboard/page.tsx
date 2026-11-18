import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SignOutButton } from "./sign-out-button";

export const metadata = { title: "Dashboard · JobTrack" };

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  return (
    <main className="mx-auto flex w-full max-w-3xl items-center justify-between p-6">
      <h1 className="text-2xl font-semibold">Hi {session.user.name}</h1>
      <SignOutButton />
    </main>
  );
}
