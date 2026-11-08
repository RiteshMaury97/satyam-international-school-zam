import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";

export function generateMetadata(): Metadata {
  return pageMetadata("Student complaint box", "Share a concern with the Satyam International School office.", "/contact/students-complaint-box");
}


export default function StudentComplaintPage() {
  return (
    <main id="main-content" className="mx-auto max-w-6xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="caption-2 mb-6 text-[#667085]"><Link href="/">Home</Link><span className="mx-2">/</span>Contact<span className="mx-2">/</span>Student’s Complaint Box</nav>
      <div className="max-w-3xl">
        <p className="caption-1 text-[#172B4D]">Contact and feedback</p>
        <h1 className="heading-2 mt-3">Student’s complaint box</h1>
        <p className="body-3 mt-4 text-[#667085]">Share a concern with the school. You may leave your name blank, but provide a phone number or email address so the office can respond.</p>
      </div>
      <div className="mt-8 max-w-3xl">
        <ContactForm type="student-complaint" title="Share a concern" description="Messages go to the school office for review. Please describe the concern clearly and respectfully." />
      </div>
    </main>
  );
}
