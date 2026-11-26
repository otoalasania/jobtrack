import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center p-6 text-center">
      <p className="text-sm font-medium text-muted-foreground">404</p>
      <h1 className="mt-2 text-xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        It may have been deleted, or the link is wrong.
      </p>
      <Link href="/dashboard" className={`${buttonVariants()} mt-6`}>
        Go to dashboard
      </Link>
    </main>
  );
}
