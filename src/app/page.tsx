import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { BriefcaseIcon, CalendarClockIcon, ListFilterIcon, SparklesIcon } from "lucide-react";
import { auth } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";

const features = [
  {
    icon: ListFilterIcon,
    title: "Everything in one list",
    text: "Search and filter every application by company, role or status.",
  },
  {
    icon: CalendarClockIcon,
    title: "Never miss a follow-up",
    text: "Set follow-up dates and see what's coming up on your dashboard.",
  },
  {
    icon: SparklesIcon,
    title: "Autofill with AI",
    text: "Paste a job posting and the form fills itself in.",
  },
];

export default async function Home() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/dashboard");

  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-6">
        <span className="flex items-center gap-2 font-semibold">
          <BriefcaseIcon className="size-5" /> JobTrack
        </span>
        <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
          Log in
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 py-16">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
          Keep your job search organized.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">
          Track every application, where it stands and when to follow up. No more spreadsheets.
        </p>
        <div className="mt-8 flex gap-3">
          <Link href="/signup" className={buttonVariants({ size: "lg" })}>
            Get started
          </Link>
          <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
            Log in
          </Link>
        </div>

        <ul className="mt-20 grid gap-6 sm:grid-cols-3">
          {features.map((feature) => (
            <li key={feature.title} className="rounded-xl border p-5">
              <feature.icon className="size-5 text-muted-foreground" />
              <p className="mt-3 font-medium">{feature.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{feature.text}</p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
