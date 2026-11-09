import type { Metadata } from "next";
import { PrivacyDataRequestForm } from "@/components/privacy-data-request-form";

export const metadata: Metadata = {
  title: "Privacy Data Request | Satyam International School",
  description:
    "Request access, correction or deletion of personal information submitted through the school website.",
};

export default function PrivacyRequestPage() {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-3xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16"
    >
      <p className="text-sm font-bold uppercase tracking-[.14em] text-orange-700">
        Privacy &amp; data
      </p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#142456] sm:text-5xl">
        Request access, correction or deletion
      </h1>
      <p className="mt-5 text-base leading-7 text-slate-700">
        Use this form for information you or your child submitted through this
        website. We may contact you to confirm identity and authority before
        sharing or changing records. Some school records may need to be retained
        for legitimate administrative or legal reasons. See our{" "}
        <a
          href="/privacy-policy"
          className="font-semibold text-orange-700 underline"
        >
          Privacy Policy
        </a>
        .
      </p>
      <section className="mt-8 rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="m-0 text-xl font-bold text-[#142456]">Your request</h2>
        <PrivacyDataRequestForm />
      </section>
    </main>
  );
}
