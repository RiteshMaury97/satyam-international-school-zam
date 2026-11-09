import type { Metadata } from "next";
import { HomePageContent } from "@/components/home/home-page-content";
import { getGalleryAlbums, type GalleryAlbum } from "@/lib/gallery-data";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Satyam International School | Lodipur, Zamania",
  description: "Discover Satyam International School in Lodipur, Zamania, Ghazipur. Learn about our approach, school information and admission enquiries.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://sischool.in/",
    siteName: "Satyam International School",
    title: "Satyam International School | Lodipur, Zamania",
    description: "A welcoming place to learn, grow and build confidence.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Satyam International School" }]
  },
  twitter: { card: "summary_large_image", title: "Satyam International School | Zamania", images: ["/opengraph-image"] }
};

const faqs = [
  { question: "Where is Satyam International School located?", answer: "Satyam International School is located at Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232326, India." },
  { question: "What are the school office hours?", answer: "The school office is open Monday to Saturday, from 9:00 AM to 4:00 PM." },
  { question: "How can I enquire about admission?", answer: "Submit the online admission enquiry form or contact the school by phone or email." }
];

const schoolJsonLd = {
  "@context": "https://schema.org", "@type": "School", name: "Satyam International School",
  url: "https://sischool.in/", email: "sischoolzam@gmail.com", telephone: ["+91 9336950476", "+91 8737000309"],
  address: { "@type": "PostalAddress", streetAddress: "Devi Dayal Marg, Lodipur", addressLocality: "Zamania", addressRegion: "Uttar Pradesh", postalCode: "232326", addressCountry: "IN" }
};
const faqJsonLd = {
  "@context": "https://schema.org", "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } }))
};

export default async function HomePage() {
  let albums: GalleryAlbum[] = [];
  try { albums = await getGalleryAlbums(); } catch { /* The public homepage remains available if gallery storage is offline. */ }

  return (
    <main id="main-content" className="overflow-hidden bg-background-primary text-text-primary">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schoolJsonLd).replace(/</g, "\\u003c") }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      <HomePageContent albums={albums} faqs={faqs} />
    </main>
  );
}
