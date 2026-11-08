import type { Metadata } from "next";
import { Inter, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SiteChrome } from "@/components/site-chrome";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

const noto = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Satyam International School, Zamania",
  description: "Satyam International School, Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh.",
  metadataBase: new URL("https://sischool.in"),
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Satyam International School",
    title: "Satyam International School | Zamania",
    description: "Satyam International School, Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh."
  },
  twitter: { card: "summary_large_image" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${noto.variable}`}><a href="#main-content" className="fixed left-4 top-4 z-[100] -translate-y-[180%] rounded-lg bg-white px-4 py-3 text-[#111] focus:translate-y-0">Skip to content</a><SiteChrome header={<SiteHeader />} footer={<SiteFooter />}>{children}</SiteChrome></body>
    </html>
  );
}
