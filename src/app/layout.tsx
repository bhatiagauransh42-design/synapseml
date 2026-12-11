import type { Metadata } from "next";
import { Shippori_Mincho, Zen_Kaku_Gothic_New } from "next/font/google";
import "./globals.css";
import { ReadingModeProvider } from "@/components/providers/ReadingModeProvider";
import { AppShell } from "@/components/shell/AppShell";
import { CourseSearchOverlay } from "@/components/courses/CourseSearchOverlay";

const shipporiMincho = Shippori_Mincho({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mincho",
  display: "swap",
});

const zenKaku = Zen_Kaku_Gothic_New({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-zen-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SynapseML | Golden Temple Sanctuary",
  description:
    "Explorable golden-hour sanctuary for Machine Learning, Deep Learning, Agentic AI, and System Design.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${shipporiMincho.variable} ${zenKaku.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-[#0e0c0a] text-[#f2eadc]">
        <ReadingModeProvider>
          <CourseSearchOverlay />
          <AppShell>{children}</AppShell>
        </ReadingModeProvider>
      </body>
    </html>
  );
}
