import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Privacy policy",
    "Privacy information for Satyam International School website enquiries.",
    "/privacy-policy",
  );
}

export default function PrivacyPolicyPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 pb-20 pt-24">
      <p className="text-sm font-medium leading-5 text-text-muted">
        Satyam International School
      </p>
      <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
        Privacy policy
      </h1>
      <p className="text-base font-normal leading-6 mt-6 text-text-secondary">
        Information submitted through admission and contact forms is used by the
        school to respond to your enquiry.
      </p>
      <h2 className="mt-8 text-xl font-semibold">Website visit statistics</h2>
      <p className="text-base font-normal leading-6 mt-3 text-text-secondary">
        We count page views and estimate daily unique visitors. The analytics
        service uses a keyed, daily hash of the network address to update
        aggregate counters; it does not save the full address or a persistent
        visitor identifier. Browser reporting uses only a broad browser family,
        such as Chrome, and does not create a device fingerprint. Counts are
        estimates and may not equal the number of people visiting the site.
      </p>
      <p className="text-base font-normal leading-6 mt-3 text-text-secondary">
        The school website does not store raw IP addresses or full browser
        user-agent strings in its analytics records. The hosting provider may
        process connection data under its own privacy and logging policies. For
        questions about information submitted to the school, contact{" "}
        <a
          href="mailto:sischoolzam@gmail.com"
          className="font-semibold underline underline-offset-4"
        >
          sischoolzam@gmail.com
        </a>
        .
      </p>
      <Link href="/" className="btn btn-primary mt-8">
        Back to home
      </Link>
    </main>
  );
}
