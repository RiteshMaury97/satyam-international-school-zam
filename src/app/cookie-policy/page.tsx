import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

export const metadata: Metadata = {
  title: "Cookie Policy | Satyam International School",
  description:
    "How essential browser storage and optional analytics work on the school website.",
};

export default function CookiePolicyPage() {
  return (
    <LegalPage
      title="Cookie & Analytics Policy"
      intro="This website uses only limited browser storage and optional, cookieless visit analytics. Last reviewed: 9 November 2026."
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
            "If you choose Allow analytics, the site sends page paths to its own analytics endpoint. It counts views and estimates daily visitors using a keyed, rotating daily hash; the full IP address is not stored in analytics records. This feature does not set an analytics cookie or create an advertising profile.",
            "Choose Reject analytics in the banner to keep the counter from recording visits. Use the Cookie settings button at the bottom of the page to change your choice later. Rejecting analytics does not block forms or school information.",
          ],
        },
        {
          title: "Third-party services",
          paragraphs: [
            "Admission and complaint forms may load Cloudflare Turnstile to prevent automated abuse. Administrator login may use Firebase Authentication and Google sign-in. Those providers may set or access necessary storage under their own policies when you use the relevant feature.",
          ],
        },
      ]}
    />
  );
}
