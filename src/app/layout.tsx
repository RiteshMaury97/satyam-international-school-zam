import type { Metadata, Viewport } from "next";
import { Inter, Montserrat, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/features/footer/Footer";
import { SiteChrome } from "@/components/site-chrome";
import { CookieConsentBanner } from "@/components/cookie-consent-banner";
import { FirebaseAnalytics } from "@/components/analytics/firebase-analytics";
import { GoogleTagManager } from "@/components/analytics/google-tag-manager";
import { ToastProvider } from "@/components/shared/ui/Toast/ToastProvider";
import { GlobalSnowfall } from "@/components/effects/GlobalSnowfall";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const noto = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Satyam International School, Zamania",
  description:
    "Satyam International School, Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh.",
  metadataBase: new URL("https://sischool.in"),
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Satyam International School",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${montserrat.variable} ${noto.variable}`}
    >
      <body id="top">
        <GlobalSnowfall />
        <ToastProvider>
          <a
            href="#main-content"
            className="fixed left-4 top-4 z-[100] -translate-y-[180%] rounded-lg bg-white px-4 py-3 text-text-primary focus:translate-y-0"
          >
            Skip to content
          </a>
          <SiteChrome header={<SiteHeader />} footer={<Footer />}>
            {children}
          </SiteChrome>
          <CookieConsentBanner />
          <FirebaseAnalytics />
          <GoogleTagManager />
        </ToastProvider>
      </body>
    </html>
  );
}
