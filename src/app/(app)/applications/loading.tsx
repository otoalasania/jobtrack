import { Skeleton } from "@/components/skeleton";
import { TitleBar } from "@/components/ui/title-bar";

export default function ApplicationsLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl p-3 pb-8 sm:p-6">
      <div className="border bg-card shadow-window">
        <TitleBar>Applications</TitleBar>
        <div className="flex flex-wrap gap-3 bg-secondary p-3 sm:p-4">
          <Skeleton className="h-10 w-44" />
          <Skeleton className="h-10 w-28" />
          <Skeleton className="h-10 min-w-48 flex-1" />
        </div>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="flex h-12 items-center gap-6 border-t px-3.5 even:bg-row-alt">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-44 max-sm:hidden" />
            <Skeleton className="h-7 w-28 max-sm:ml-auto" />
            <Skeleton className="h-4 w-20 max-md:hidden" />
            <Skeleton className="ml-auto h-4 w-24 max-md:hidden" />
          </div>
        ))}
      </div>
    </main>
  );
}
