import "@fontsource/young-serif";
import "@fontsource-variable/albert-sans";
import "./globals.css";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui/toast";

export const metadata: Metadata = {
  title: { default: "Marisol: lakeside cooking, on TableFlow", template: "%s | Marisol" },
  description: "Read the menu and choose your own table by the lake. A demonstration of the TableFlow restaurant platform.",
};

export const viewport: Viewport = { themeColor: "#2b1124" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-50 bg-ink px-4 py-3 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
        <SiteHeader />
        <main id="main" className="flex-1">{children}</main>
        <SiteFooter />
        <Toaster />
      </body>
    </html>
  );
}
