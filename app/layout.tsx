import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.defaultTitle, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, locale: "en_AE" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" dir="ltr" className={`${GeistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col" style={{ ["--font-sans-loaded" as string]: "var(--font-geist-sans)" }}>
        {children}
      </body>
    </html>
  );
}
