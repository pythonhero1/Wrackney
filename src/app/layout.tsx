import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/Header";
import { Stage } from "@/components/Stage";
import { siteUrl } from "@/lib/site";
import "./globals.css";
const young = localFont({ src: "../fonts/young-serif-latin-400-normal.woff2", variable: "--font-young", weight: "400", display: "swap" });
const hanken = localFont({ src: "../fonts/hanken-grotesk-latin-wght-normal.woff2", variable: "--font-hanken", weight: "100 900", display: "swap" });
const description = "A concept hotel on a tidal island. Pull the sea up your window, light four rooms, and book a stay around the tide.";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Wrackney, a hotel the sea lets you into (concept)", template: "%s | Wrackney concept hotel" },
  description,
  openGraph: { title: "Wrackney, a hotel the sea lets you into", description, images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "A lamplit room with a stone bath and an arched window, half under the sea, with the word Wrackney standing in the water" }], type: "website" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0d0705" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${young.variable} ${hanken.variable}`}>
      <body className="font-sans antialiased">
        <a href="#main" className="fixed left-3 top-3 z-50 -translate-y-24 rounded-full bg-lamp px-5 py-3 font-semibold text-ink focus:translate-y-0">Skip to content</a>
        <Stage />
        <Header />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      </body>
    </html>
  );
}
