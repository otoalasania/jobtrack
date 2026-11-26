import Link from "next/link";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token, error } = await searchParams;

  // Better Auth sends people here with ?error=INVALID_TOKEN when the link is old or used.
  if (typeof token !== "string" || error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>This link doesn&apos;t work anymore</CardTitle>
          <CardDescription>
            Reset links work once and expire after 1 hour. Ask for a new one.
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Link href="/forgot-password" className="text-sm underline underline-offset-4">
            Send a new link
          </Link>
        </CardFooter>
      </Card>
    );
  }

  return <ResetPasswordForm token={token} />;
}
