import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";

export function generateMetadata(): Metadata {
  return pageMetadata("Privacy policy", "Privacy information for Satyam International School website enquiries.", "/privacy-policy");
}


export default function PrivacyPolicyPage() {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-4 pb-20 pt-24">
      <p className="text-sm font-medium leading-5 text-[#667085]">Satyam International School</p>
      <h1 className="text-5xl font-semibold leading-none tracking-tight mt-3">Privacy policy</h1>
      <p className="text-base font-normal leading-6 mt-6 text-[#475467]">
        We use the details submitted through the admission enquiry form to respond to your enquiry.
        Further information about data handling, retention and your rights will be published here.
      </p>
      <p className="text-base font-normal leading-6 mt-4 text-[#475467]">{"{{Full privacy policy}}"}</p>
      <Link href="/" className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] mt-8 bg-[#172B4D] text-white">Back to home</Link>
    </main>
  );
}
