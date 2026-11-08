import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export function generateMetadata(): Metadata {
  return pageMetadata("Privacy policy", "Privacy information for Satyam International School website enquiries.", "/privacy-policy");
}


export default function PrivacyPolicyPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 pb-20 pt-24">
      <p className="text-sm font-medium leading-5 text-text-muted">Satyam International School</p>
      <h1 className="text-5xl font-semibold leading-none tracking-tight mt-3">Privacy policy</h1>
      <p className="text-base font-normal leading-6 mt-6 text-text-secondary">
        We use the details submitted through the admission enquiry form to respond to your enquiry.
        Further information about data handling, retention and your rights will be published here.
      </p>
      <p className="text-base font-normal leading-6 mt-4 text-text-secondary">{"{{Full privacy policy}}"}</p>
      <Link href="/" className="btn btn-primary mt-8">Back to home</Link>
    </main>
  );
}
