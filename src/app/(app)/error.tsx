"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { TitleBar } from "@/components/ui/title-bar";

export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto w-full max-w-md p-4 py-24">
      <div className="border bg-card text-card-foreground shadow-window">
        <TitleBar>
          <h1>Something went wrong</h1>
        </TitleBar>
        <div className="px-6 py-10 text-center">
          <p className="text-sm">We couldn&apos;t load this page. It&apos;s probably temporary.</p>
          <Button className="mt-6" onClick={() => retry()}>
            Try again
          </Button>
        </div>
      </div>
    </main>
  );
}
