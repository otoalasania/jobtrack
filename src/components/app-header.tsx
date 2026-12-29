"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BriefcaseBusinessIcon, LayoutDashboardIcon, SlidersHorizontalIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { cn } from "cn";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/applications", label: "Applications", icon: BriefcaseBusinessIcon },
  { href: "/settings", label: "Settings", icon: SlidersHorizontalIcon },
];

export function AppHeader({ userName }: { userName: string }) {
  const pathname = usePathname();

  return (
    <header className="border-b bg-secondary text-secondary-foreground">
      {/* One row on a laptop. On smaller screens the menu gets a row of its own, so it's easy to tap. */}
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-3 py-2 sm:px-6">
        <Link href="/dashboard" className="flex min-h-11 items-center">
          <Logo />
        </Link>
        <nav className="order-last flex w-full gap-2 lg:order-none lg:w-auto">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-10 grow items-center justify-center gap-2 border px-2 text-xs font-bold sm:px-4 sm:text-sm lg:grow-0 touch:h-11",
                  active ? "bg-primary text-primary-foreground" : "hover:bg-row-hover",
                )}
              >
                <link.icon className="hidden size-4 sm:block" aria-hidden />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden h-10 max-w-48 items-center border bg-card px-3 text-sm text-card-foreground md:flex lg:hidden xl:flex">
            <span className="truncate">{userName}</span>
          </span>
          <ThemeToggle />
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
