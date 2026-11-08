import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export function generateMetadata(): Metadata {
  return pageMetadata("Privacy policy", "Privacy information for Satyam International School website enquiries.", "/privacy-policy");
}


export default function PrivacyPolicyPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 pb-20 pt-24">
      <p className="caption-1 text-[#667085]">Satyam International School</p>
      <h1 className="heading-2 mt-3">Privacy policy</h1>
      <p className="body-3 mt-6 text-[#475467]">
        We use the details submitted through the admission enquiry form to respond to your enquiry.
        Further information about data handling, retention and your rights will be published here.
      </p>
      <p className="body-3 mt-4 text-[#475467]">{"{{Full privacy policy}}"}</p>
      <Link href="/" className="school-button mt-8 bg-[#172B4D] text-white">Back to home</Link>
    </main>
  );
}
