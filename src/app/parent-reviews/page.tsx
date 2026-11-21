import type { Metadata } from "next";
import { StudentReviewShowcase } from "@/app/student-reviews/StudentReviewShowcase";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Parent Reviews",
  "Read parent experiences and reviews of Satyam International School.",
  "/parent-reviews",
);

export default function ParentReviewsPage() {
  return (
    <main id="main-content">
      <StudentReviewShowcase role="parent" />
    </main>
  );
}
