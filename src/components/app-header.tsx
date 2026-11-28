"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SettingsIcon } from "lucide-react";
import { Logo, LogoMark } from "@/components/logo";
import { cn } from "cn";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/applications", label: "Applications" },
  { href: "/settings", label: "Settings" },
];

export function AppHeader({ userName }: { userName: string }) {
  const pathname = usePathname();

  return (
    <header className="border-b">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2.5 px-4 sm:gap-6 sm:px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
          {/* Just the tile on a phone, so the menu fits. */}
          <LogoMark className="sm:hidden" />
          <Logo className="hidden sm:block" />
        </Link>
        <nav className="flex items-center gap-3 text-sm sm:gap-4">
          {links.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "transition-colors hover:text-foreground",
                  active ? "font-medium text-foreground" : "text-muted-foreground",
                )}
              >
                {/* On a phone Settings is just a gear, so the header fits. */}
                {link.href === "/settings" ? (
                  <>
                    <SettingsIcon className="size-4 sm:hidden" aria-label="Settings" />
                    <span className="hidden sm:inline">{link.label}</span>
                  </>
                ) : (
                  link.label
                )}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1 sm:gap-3">
          <span className="hidden text-sm text-muted-foreground md:inline">{userName}</span>
          <ThemeToggle />
          <SignOutButton />
        </div>
      </div>
    </header>
  );
}
