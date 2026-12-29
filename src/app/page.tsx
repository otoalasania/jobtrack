import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  BarChart3Icon,
  BellIcon,
  CheckIcon,
  CheckSquareIcon,
  FileSpreadsheetIcon,
  KanbanIcon,
  SparklesIcon,
} from "lucide-react";
import { auth } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import { DemoButton } from "@/components/demo-button";
import { Logo } from "@/components/logo";
import { GithubIcon } from "@/components/github-icon";
import { githubUrl, siteDescription, siteName, siteUrl } from "@/lib/site";
import { ThemeToggle } from "@/components/theme-toggle";
import { ProductPreview } from "./product-preview";
import { DemoVideo } from "./demo-video";

const features = [
  {
    icon: FileSpreadsheetIcon,
    title: "Bring your spreadsheet",
    text: "Upload a CSV or Excel file, or paste from Google Sheets. AI sorts out the columns, dates and links for you.",
  },
  {
    icon: KanbanIcon,
    title: "Table or board",
    text: "A fast table for scanning a hundred jobs, or a board where you drag a card from Applied to Interview.",
  },
  {
    icon: SparklesIcon,
    title: "Autofill from a posting",
    text: "Paste the job ad and the company, role, salary and location fill themselves in.",
  },
  {
    icon: BellIcon,
    title: "Never forget a follow-up",
    text: "Set a date and it shows up on your dashboard, highlighted when it's close.",
  },
  {
    icon: BarChart3Icon,
    title: "See what's working",
    text: "Applications per week, and how many of them turned into interviews and offers.",
  },
  {
    icon: CheckSquareIcon,
    title: "Edit in bulk",
    text: "Select a bunch of rows to change their status, delete them or export them as CSV.",
  },
];

const highlights = ["CSV & Excel import", "AI autofill", "Follow-up reminders"];

const steps = [
  { title: "Add your jobs", text: "Import the sheet you already have, or add jobs one by one in seconds." },
  { title: "Keep them moving", text: "Update a status in one click as you hear back. Every change is saved." },
  { title: "Learn from it", text: "Your dashboard shows your pace and which applications get answers." },
];

export const metadata = { alternates: { canonical: "/" } };

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: siteName,
  url: siteUrl,
  description: siteDescription,
  image: `${siteUrl}/opengraph-image`,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export default async function Home({ searchParams }: PageProps<"/">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/dashboard");

  const { demo } = await searchParams;

  return (
    <div className="flex flex-1 flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <header className="border-b bg-secondary text-secondary-foreground">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
          <Logo />
          <nav className="flex w-full items-center gap-2 sm:w-auto">
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="JobTrack on GitHub"
              className={buttonVariants({ variant: "outline", size: "icon" })}
            >
              <GithubIcon className="size-4" />
            </a>
            <ThemeToggle />
            <Link href="/login" className={`${buttonVariants({ variant: "outline" })} max-sm:ml-auto`}>
              Log in
            </Link>
            <Link href="/signup" className={buttonVariants({ variant: "outline" })}>
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid w-full max-w-7xl items-center gap-16 overflow-x-clip px-4 pt-10 sm:px-6 pb-24 lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:pt-14">
          <div className="text-center lg:text-left">
            <p className="mx-auto mb-5 flex w-fit items-center gap-2 border bg-card px-3 py-1 font-heading text-sm text-card-foreground lg:mx-0">
              <span className="size-3 border border-status-foreground bg-status-offer" /> Free · Bring your own spreadsheet
            </p>
            <h1 className="text-4xl leading-tight text-balance sm:text-5xl">
              Your job search, finally organized.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-lg text-pretty lg:mx-0">
              Track every application in a table or on a board, see where each one stands and never
              miss a follow-up. Import your old sheet in a minute.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link href="/signup" className={buttonVariants({ size: "lg" })}>
                Get started free
              </Link>
              <DemoButton />
            </div>
            <p className="mt-4 text-sm">
              {demo === "failed"
                ? "Sorry, the demo couldn't start. Please try again."
                : demo === "limited"
                  ? "Lots of demos were started from your network. Please try again in an hour."
                  : "The demo needs no sign-up. It's filled with sample jobs."}
            </p>

            <ul className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm lg:justify-start">
              {highlights.map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <CheckIcon className="size-4" strokeWidth={3} /> {item}
                </li>
              ))}
            </ul>
          </div>

          <ProductPreview />
        </section>

        <section className="border-y bg-secondary text-secondary-foreground">
          <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="text-center text-3xl sm:text-4xl">
              Everything a spreadsheet can&apos;t do
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-base text-balance">
              All the tools to stay on top of fifty open applications, without the mess.
            </p>
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <li key={feature.title} className="border bg-card p-6 text-card-foreground shadow-button">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center border border-status-foreground bg-status-applied text-status-foreground">
                      <feature.icon className="size-5" />
                    </span>
                    <h3 className="text-base font-bold">{feature.title}</h3>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed">{feature.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-4 pt-20 sm:px-6">
          <h2 className="text-center text-3xl sm:text-4xl">See it in action</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-base text-balance">
            Half a minute in the real app: the dashboard, search, the board and a note on an interview.
          </p>
          <div className="mt-10">
            <DemoVideo duration={28.5} />
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-center text-3xl sm:text-4xl">How it works</h2>
          <ol className="mt-12 grid gap-6 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="border bg-card p-6 text-center text-card-foreground shadow-button">
                <span className="mx-auto flex size-11 items-center justify-center border bg-title-bar font-heading text-xl font-bold text-title-bar-foreground">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-base font-bold">{step.title}</h3>
                <p className="mx-auto mt-1.5 max-w-xs text-sm leading-relaxed">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
          <div className="border bg-title-bar px-6 py-14 text-center text-title-bar-foreground shadow-window">
            <h2 className="text-3xl sm:text-4xl">Ready to get organized?</h2>
            <p className="mx-auto mt-4 max-w-lg text-base text-balance">
              It takes a minute to start, and your old spreadsheet comes with you.
            </p>
            <Link
              href="/signup"
              className={`${buttonVariants({ size: "lg" })} mt-8`}
            >
              Get started free
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t bg-secondary text-secondary-foreground">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-sm sm:px-6">
          <Logo />
          <span className="flex flex-wrap items-center gap-x-4 gap-y-2">
            Built with Next.js, Postgres and a bit of AI.
            <a href={githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-link underline underline-offset-4 hover:no-underline touch:min-h-11">
              <GithubIcon className="size-4" /> Open source on GitHub
            </a>
          </span>
        </div>
      </footer>
    </div>
  );
}
