import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { DownloadIcon } from "lucide-react";
import { auth } from "@/lib/auth";
import { isDemoEmail } from "@/lib/demo-data";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfileForm } from "./profile-form";
import { ChangePasswordForm } from "./change-password-form";
import { DeleteAccount } from "./delete-account";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const isDemo = isDemoEmail(session.user.email);

  return (
    <main className="mx-auto grid w-full max-w-2xl gap-6 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Your account and your data.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>{isDemo ? "A demo account." : session.user.email}</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm name={session.user.name} />
        </CardContent>
      </Card>

      {!isDemo && (
        <Card>
          <CardHeader>
            <CardTitle>Password</CardTitle>
            <CardDescription>Changing it signs you out on your other devices.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Your data</CardTitle>
          <CardDescription>
            Download every application. The CSV opens in Excel and can be imported again; the JSON also has
            the status history.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {/* Plain links: the browser downloads the file, no JavaScript needed. */}
          <a href="/api/export?format=csv" className={buttonVariants({ variant: "outline" })}>
            <DownloadIcon /> Download CSV
          </a>
          <a href="/api/export?format=json" className={buttonVariants({ variant: "outline" })}>
            <DownloadIcon /> Download JSON
          </a>
        </CardContent>
      </Card>

      <Card className="border-destructive/40">
        <CardHeader>
          <CardTitle>Delete account</CardTitle>
          <CardDescription>
            {isDemo
              ? "Demo accounts and their data are deleted by themselves after a day."
              : "Deletes your account and every application in it. You can't undo this."}
          </CardDescription>
        </CardHeader>
        {!isDemo && (
          <CardContent>
            <DeleteAccount />
          </CardContent>
        )}
      </Card>
    </main>
  );
}
