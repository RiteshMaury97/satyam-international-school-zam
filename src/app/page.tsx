import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  return {
  title: "Satyam International School | Zamania, Uttar Pradesh",
  description: "Visit Satyam International School at Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh. Contact the school about admission and general enquiries.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://sischool.in/",
    siteName: "Satyam International School",
    title: "Satyam International School | Zamania, Uttar Pradesh",
    description: "Contact Satyam International School in Lodipur, Zamania, Uttar Pradesh.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Satyam International School" }]
  },
  twitter: { card: "summary_large_image", title: "Satyam International School | Zamania", description: "Contact Satyam International School in Lodipur, Zamania, Uttar Pradesh.", images: ["/opengraph-image"] }
  };
}

const faqs = [
  { question: "Where is Satyam International School located?", answer: "Satyam International School is located at Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232326, India." },
  { question: "What are the school office hours?", answer: "The school office is open Monday to Saturday, from 9:00 AM to 4:00 PM." },
  { question: "How can I enquire about admission?", answer: "You can submit the online admission enquiry form on this website or contact the school by phone or email." }
];

const schoolJsonLd = {
  "@context": "https://schema.org",
  "@type": "School",
  name: "Satyam International School",
  url: "https://sischool.in/",
  email: "satyam6227@gmail.com",
  telephone: ["+91 9336950476", "+91 8737000309"],
  address: {
    "@type": "PostalAddress",
    streetAddress: "Devi Dayal Marg, Lodipur",
    addressLocality: "Zamania",
    addressRegion: "Uttar Pradesh",
    postalCode: "232326",
    addressCountry: "IN"
  }
};
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer }
  }))
};

function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export default function HomePage() {
  return (
    <main id="main-content">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schoolJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqJsonLd) }} />
      <section className="mx-auto flex min-h-[70vh] max-w-6xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="caption-1 mb-4 text-[var(--muted)]">Lodipur, Zamania</p>
        <h1 className="heading-1 max-w-[680px] bg-gradient-to-r from-black to-[#666666] bg-clip-text text-transparent">
          Where your child learns with confidence and discipline
        </h1>
        <p className="body-3 mt-6 max-w-[680px] text-[var(--muted)]">
          Satyam International School is located in Lodipur, Zamania. Contact the school to learn more about admission and school information.
        </p>
        <a className="school-button mt-8 bg-[var(--brand-primary)] text-white hover:opacity-90" href="/online-admission-form">
          Enquire about admission
        </a>
        <p className="caption-2 mt-6 text-[var(--muted)]">Monday to Saturday · 9:00 AM to 4:00 PM</p>
        <div className="mt-12 flex min-h-64 w-full max-w-4xl items-center justify-center rounded-2xl bg-[var(--brand-secondary)] p-8">
          <p className="body-2 text-[var(--muted)]">{"{{School building photograph}}"}</p>
        </div>
      </section>
      <section aria-labelledby="home-faq-heading" className="mx-auto max-w-4xl px-4 pb-20 pt-12">
        <p className="caption-1 text-[var(--muted)]">Helpful information</p>
        <h2 id="home-faq-heading" className="heading-3 mt-3">Frequently asked questions</h2>
        <div className="mt-8 divide-y divide-black/10 dark:divide-white/10">
          {faqs.map((faq) => <details key={faq.question} className="py-5">
            <summary className="title-2 cursor-pointer">{faq.question}</summary>
            <p className="body-3 mt-3 text-[var(--muted)]">{faq.answer}</p>
          </details>)}
        </div>
      </section>
    </main>
  );
}
