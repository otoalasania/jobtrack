import { Skeleton } from "@/components/skeleton";

export default function ApplicationsLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="grid gap-2">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
        <Skeleton className="h-8 w-56" />
      </div>
      <Skeleton className="mb-4 h-8" />
      <div className="rounded-xl border">
        <Skeleton className="h-8 rounded-none rounded-t-xl" />
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="flex items-center gap-6 border-t px-3 py-2.5">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-5 w-20 rounded-full" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="ml-auto h-4 w-24" />
          </div>
        ))}
      </div>
    </main>
  );
}
