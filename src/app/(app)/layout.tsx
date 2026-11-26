import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isDemoEmail } from "@/lib/demo-data";
import { AppHeader } from "@/components/app-header";
import { DemoBanner } from "@/components/demo-banner";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  return (
    <>
      <AppHeader userName={session.user.name} />
      {isDemoEmail(session.user.email) && <DemoBanner />}
      {children}
    </>
  );
}
