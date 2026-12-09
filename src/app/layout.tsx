import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import BuiltByBadge from "@/components/BuiltByBadge";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tulu Kalpuga — Learn & Write Tulu-Tigalari Script",
  description:
    "Tulu Kalpuga: Transliterate English names into the Unicode 16.0 Tulu-Tigalari script with syllable-by-syllable grammar breakdowns and a complete script reference.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-black text-[#F5F5F7] selection:bg-[#0A84FF]/30 selection:text-white">
        <div className="flex-1">{children}</div>
        <BuiltByBadge />
      </body>
    </html>
  );
}
