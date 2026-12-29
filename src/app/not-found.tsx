import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { TitleBar } from "@/components/ui/title-bar";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center p-4">
      <div className="border bg-card text-center text-card-foreground shadow-window">
        <TitleBar className="text-left">404</TitleBar>
        <div className="px-6 py-10">
          <h1 className="text-2xl">Page not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            It may have been deleted, or the link is wrong.
          </p>
          <Link href="/dashboard" className={`${buttonVariants()} mt-6`}>
            Go to dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
