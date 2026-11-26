import Link from "next/link";
import { createApplication } from "@/actions/applications";
import { ApplicationForm } from "@/components/application-form";

export const metadata = { title: "New application · JobTrack" };

export default function NewApplicationPage() {
  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Link
        href="/applications"
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back to applications
      </Link>
      <h1 className="mt-4 mb-6 text-2xl font-semibold">New application</h1>
      <ApplicationForm action={createApplication} showAutofill />
    </main>
  );
}
