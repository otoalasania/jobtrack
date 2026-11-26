import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { updateApplication } from "@/actions/applications";
import { ApplicationForm } from "@/components/application-form";
import { auth } from "@/lib/auth";
import { getOwnedApplication } from "@/lib/data/applications";
import { toDateInputValue } from "@/lib/format";

export const metadata = { title: "Edit application · JobTrack" };

export default async function EditApplicationPage({ params }: PageProps<"/applications/[id]/edit">) {
  const { id } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const application = await getOwnedApplication(id, session.user.id);
  if (!application) notFound();

  return (
    <main className="mx-auto w-full max-w-2xl p-6">
      <Link
        href={`/applications/${application.id}`}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back to application
      </Link>
      <h1 className="mt-4 mb-6 text-2xl font-semibold">Edit application</h1>
      <ApplicationForm
        action={updateApplication.bind(null, application.id)}
        submitLabel="Save changes"
        defaultValues={{
          company: application.company,
          role: application.role,
          url: application.url ?? "",
          status: application.status,
          salaryMin: application.salaryMin ?? "",
          salaryMax: application.salaryMax ?? "",
          location: application.location ?? "",
          notes: application.notes ?? "",
          appliedAt: toDateInputValue(application.appliedAt),
          followUpAt: toDateInputValue(application.followUpAt),
        }}
      />
    </main>
  );
}
