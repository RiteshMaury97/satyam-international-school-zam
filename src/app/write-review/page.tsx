import type { Metadata } from "next";
import { ReviewExperience } from "@/app/parent-student-reviews/ReviewExperience";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Write a Review",
  "Share your experience as a parent or student at Satyam International School.",
  "/write-review",
);

export default function WriteReviewPage() {
  return (
    <main id="main-content" className="bg-[#fffaf6] text-[#10234f]">
      <ReviewExperience view="submit" />
    </main>
  );
}
