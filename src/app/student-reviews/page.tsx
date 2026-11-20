import type { Metadata } from "next";
import { ReviewExperience } from "@/app/parent-student-reviews/ReviewExperience";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Parent & Student Reviews",
  "Share and read approved parent and student reviews of Satyam International School.",
  "/student-reviews",
);

export default function StudentReviewsPage() {
  return (
    <main
      id="main-content"
      className="overflow-hidden bg-[#fffaf6] text-[#10234f]"
    >
      <section className="relative isolate overflow-hidden border-b border-orange-100 bg-[radial-gradient(ellipse_at_78%_10%,rgba(255,221,195,.7),transparent_42%),linear-gradient(115deg,#fffaf6_0%,#fff_52%,#fff2e8_100%)]">
        <div
          aria-hidden="true"
          className="absolute -right-28 -top-32 -z-10 size-[30rem] rounded-full border-[36px] border-orange-100/80"
        />
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-100/80 px-4 py-2 text-sm font-bold text-orange-900">
            Parent &amp; Student Reviews
          </span>
          <h1 className="mt-5 max-w-4xl text-[clamp(2.7rem,6vw,5rem)] font-black leading-[1.02] tracking-[-.05em]">
            School life, in <span className="text-orange-600">your words.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-700">
            Read community perspectives and share your experience with Satyam
            International School. Submissions are reviewed before publication.
          </p>
        </div>
      </section>
      <ReviewExperience initialRole="student" />
    </main>
  );
}
