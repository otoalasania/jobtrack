"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

// Puts a "dark" class on <html>, which the Tailwind dark: styles key off.
// Follows the system setting until you pick one yourself.
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}
