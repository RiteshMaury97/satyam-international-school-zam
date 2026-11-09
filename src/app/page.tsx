import type { Metadata } from "next";
import { HomePageContent } from "@/components/home/home-page-content";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Satyam International School | Lodipur, Zamania",
  description:
    "Discover Satyam International School in Lodipur, Zamania, Ghazipur. Learn about our approach, school information and admission enquiries.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://sischool.in/",
    siteName: "Satyam International School",
    title: "Satyam International School | Lodipur, Zamania",
    description: "A welcoming place to learn, grow and build confidence.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Satyam International School",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Satyam International School | Zamania",
    images: ["/opengraph-image"],
  },
};

const schoolJsonLd = {
  "@context": "https://schema.org",
  "@type": "School",
  name: "Satyam International School",
  url: "https://sischool.in/",
  email: "sischoolzam@gmail.com",
  telephone: ["+91 9336950476", "+91 8737000309"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Devi Dayal Marg, Lodipur",
    addressLocality: "Zamania",
    addressRegion: "Uttar Pradesh",
    postalCode: "232326",
    addressCountry: "IN",
  },
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schoolJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <HomePageContent />
    </>
  );
}
