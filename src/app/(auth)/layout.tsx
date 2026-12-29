import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/logo";

export default async function AuthLayout({ children }: LayoutProps<"/">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/dashboard");

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="grid w-full max-w-sm gap-6">
        <Link href="/" className="flex min-h-11 items-center justify-self-center" aria-label="JobTrack home">
          <Logo className="h-12" />
        </Link>
        {children}
      </div>
    </main>
  );
}
