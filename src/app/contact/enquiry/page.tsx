import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";

export function generateMetadata(): Metadata {
  return pageMetadata("General enquiry", "Send a general question to Satyam International School in Zamania.", "/contact/enquiry");
}


export default function EnquiryPage() {
  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="caption-2 mb-6 text-[#667085]"><Link href="/">Home</Link><span className="mx-2">/</span>Contact<span className="mx-2">/</span>Enquiry</nav>
      <div className="max-w-3xl">
        <p className="caption-1 text-[#172B4D]">Contact and feedback</p>
        <h1 className="heading-2 mt-3">Send a general enquiry</h1>
        <p className="body-3 mt-4 text-[#667085]">Ask the school a question and share the best way for the team to reach you.</p>
      </div>
      <div className="mt-8 max-w-3xl">
        <ContactForm type="enquiry" title="Your enquiry" description="Complete the details below. Required fields are marked with an asterisk." />
      </div>
    </main>
  );
}
