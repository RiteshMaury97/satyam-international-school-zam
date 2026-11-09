import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "General enquiry",
    "Send a general question to Satyam International School in Zamania.",
    "/contact/enquiry",
  );
}

export default function EnquiryPage() {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-6xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
    >
      <nav
        aria-label="Breadcrumb"
        className="text-sm font-normal leading-5 mb-6 text-text-muted"
      >
        <Link href="/">Home</Link>
        <span className="mx-2">/</span>Contact<span className="mx-2">/</span>
        Enquiry
      </nav>
      <div className="max-w-3xl">
        <p className="text-sm font-medium leading-5 text-brand-deep">
          Contact and feedback
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Send a general enquiry
        </h1>
        <p className="text-base font-normal leading-6 mt-4 text-text-muted">
          Ask the school a question and share the best way for the team to reach
          you.
        </p>
      </div>
      <div className="mt-8 max-w-3xl">
        <ContactForm
          type="enquiry"
          title="Your enquiry"
          description="Complete the details below. Required fields are marked with an asterisk."
        />
      </div>
    </main>
  );
}
