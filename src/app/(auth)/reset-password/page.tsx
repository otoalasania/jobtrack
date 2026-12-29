import Link from "next/link";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata = { title: "Choose a new password", robots: { index: false } };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token, error } = await searchParams;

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
          <Link href="/forgot-password" className="text-sm inline-flex items-center text-link underline underline-offset-4 hover:no-underline touch:min-h-11">
            Send a new link
          </Link>
        </CardFooter>
      </Card>
    );
  }

  return <ResetPasswordForm token={token} />;
}
