import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Pixelify_Sans } from "next/font/google";
import Script from "next/script";
import { themeScript } from "@/lib/theme-script";
import { timeZoneScript } from "@/lib/today";
import { siteDescription, siteName, siteUrl } from "@/lib/site";
import "./globals.css";

// For titles and small badges only. Everything else is Verdana, which needs no download.
const pixelify = Pixelify_Sans({
  variable: "--font-pixelify",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // Makes the social image and other links absolute, which link previews need.
  metadataBase: new URL(siteUrl),
  title: { default: `${siteName}: job application tracker`, template: `%s · ${siteName}` },
  description: siteDescription,
  applicationName: siteName,
  openGraph: { type: "website", siteName, url: "/", description: siteDescription },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // The theme script adds the "dark" class before React loads, which React would otherwise warn about.
      suppressHydrationWarning
      className={`${pixelify.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Script id="theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <Script id="time-zone" strategy="beforeInteractive">
          {timeZoneScript}
        </Script>
        {children}
        {/* Page views on Vercel, without cookies. Does nothing locally. */}
        <Analytics />
      </body>
    </html>
  );
}
