import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Cookie Policy", "How essential browser storage and optional analytics work on the school website.", "/cookie-policy");

export default function CookiePolicyPage() {
  return (
    <LegalPage
      variant="cookie"
      title="Cookie & Analytics Policy"
      intro="This website uses limited browser storage and optional analytics. Last reviewed: 9 November 2026."
      sections={[
        {
          title: "Essential storage",
          paragraphs: [
            "The site stores your analytics choice in this browser's local storage as sis-cookie-consent-v1. This lets the website remember whether you accepted or rejected optional analytics. It is not used for advertising or cross-site tracking.",
            "Administrator authentication uses a secure, HttpOnly session cookie when an authorized administrator signs in. Security and CAPTCHA providers may use necessary storage while those features are in use.",
          ],
        },
        {
          title: "Optional analytics",
          paragraphs: [
            "If you choose Allow analytics, Firebase Analytics (Google Analytics for Firebase) receives page views and page paths, Google Tag Manager loads the configured tag container, and the site's own endpoint counts views and estimates daily visitors using a keyed, rotating daily hash. Tags enabled in that container may process data according to their providers' terms and privacy policies. The school does not store full IP addresses in its visitor records. Google may process data under its own service terms and privacy policy.",
            "Choose Reject analytics to prevent both analytics services from recording page views. Use the Cookie settings button at the bottom of the page to change your choice later. Rejecting analytics does not block forms or school information.",
          ],
        },
        {
          title: "Third-party services",
          paragraphs: [
            "Google Firebase Analytics and Google Tag Manager load only after you allow analytics. Admission and complaint forms may load Cloudflare Turnstile to prevent automated abuse. Administrator login may use Firebase Authentication and Google sign-in. Those providers may process data under their own policies when you use the relevant feature.",
          ],
        },
      ]}
    />
  );
}
