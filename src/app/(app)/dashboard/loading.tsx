import { Skeleton } from "@/components/skeleton";

function LoadingWindow({ className }: { className: string }) {
  return (
    <div className={`border bg-card shadow-window ${className}`}>
      <div className="h-12 border-b bg-title-bar" />
      <div className="grid gap-4 p-5">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-5" />
        <Skeleton className="h-5 w-1/2" />
      </div>
    </div>
  );
}

export default function DashboardLoading() {
  return (
    <main className="mx-auto w-full max-w-7xl p-3 pb-8 sm:p-6">
      <Skeleton className="mb-6 h-10 w-48" />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="grid h-32 content-start gap-3 border bg-card p-4 shadow-button">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-8 w-12" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <LoadingWindow className="h-80" />
        <LoadingWindow className="h-80" />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <LoadingWindow className="h-75" />
        <LoadingWindow className="h-75" />
      </div>
    </main>
  );
}
