import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Student complaint box",
    "Share a concern with the Satyam International School office.",
    "/contact/students-complaint-box",
  );
}

export default function StudentComplaintPage() {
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
        Student’s Complaint Box
      </nav>
      <div className="max-w-3xl">
        <p className="text-sm font-medium leading-5 text-brand-deep">
          Contact and feedback
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
          Student’s complaint box
        </h1>
        <p className="text-base font-normal leading-6 mt-4 text-text-muted">
          Share a concern with the school. You may leave your name blank, but
          provide a phone number or email address so the office can respond.
        </p>
      </div>
      <div className="mt-8 max-w-3xl">
        <ContactForm
          type="student-complaint"
          title="Share a concern"
          description="Messages go to the school office for review. Please describe the concern clearly and respectfully."
        />
      </div>
    </main>
  );
}
