"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { THEME_STORAGE_KEY } from "@/lib/theme-script";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  function toggle() {
    const dark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
  }

  return (
    <Button variant="ghost" size="icon-sm" aria-label="Switch between light and dark mode" onClick={toggle}>
      {/* Both icons render and CSS picks one, so the server and browser HTML match. */}
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
    </Button>
  );
}
