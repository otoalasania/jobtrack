"use client";

import { useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SearchIcon } from "lucide-react";
import { APPLICATION_STATUSES, STATUS_LABELS } from "@/lib/application-status";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const statusItems = [
  { value: "all", label: "All statuses" },
  ...APPLICATION_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] })),
];

export function ApplicationFilters({ showStatus = true }: { showStatus?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const currentQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(currentQuery);
  const [syncedQuery, setSyncedQuery] = useState(currentQuery);
  const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The URL can change without typing (back button, "Clear filters"), so follow it.
  if (currentQuery !== syncedQuery) {
    setSyncedQuery(currentQuery);
    if (query.trim() !== currentQuery) setQuery(currentQuery);
  }

  function updateParams(changes: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(changes)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    // Any filter change makes the old page number meaningless.
    params.delete("page");

    const search = params.toString();
    startTransition(() => {
      router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false });
    });
  }

  function handleSearch(value: string) {
    setQuery(value);
    // Wait until the user stops typing before hitting the server.
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => {
      if (value.trim() !== currentQuery) updateParams({ q: value.trim() || null });
    }, 300);
  }

  return (
    <div className="flex min-w-0 flex-1 basis-full flex-col gap-3 sm:flex-row lg:basis-0" data-pending={isPending || undefined}>
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-card-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(event) => handleSearch(event.target.value)}
          placeholder="Search company, role, location, notes…"
          aria-label="Search applications"
          className="pl-10"
          maxLength={100}
        />
      </div>
      {showStatus && (
        <Select
          items={statusItems}
          value={searchParams.get("status") ?? "all"}
          onValueChange={(value) => updateParams({ status: value === "all" ? null : value })}
        >
          <SelectTrigger className="w-full sm:w-44" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {statusItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
}
