import type { Metadata } from "next";
import { Baloo_2, IBM_Plex_Sans_Thai, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Navbar } from "@/components/layout/navbar";
import Providers from "./providers";

// Thai + Latin sans: the main UI font (Geist has no Thai glyphs)
const plexThai = IBM_Plex_Sans_Thai({
  variable: "--font-plex-thai",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

// Display / heading font for queue numbers, timers, and English titles (Figma Baloo 2 Bold)
const baloo2 = Baloo_2({
  variable: "--font-baloo-2",
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

// Code-style accent (tabs like "register.ts"); Thai text falls back to Plex Thai
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "OpenCom 2026",
  description: "OpenCom 2026",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="th"
      className={`${plexThai.variable} ${baloo2.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          {children}
          <Navbar />
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
