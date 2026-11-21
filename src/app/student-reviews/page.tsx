import type { Metadata } from "next";
import { StudentReviewShowcase } from "@/app/student-reviews/StudentReviewShowcase";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Student Reviews",
  "Read published student reviews of Satyam International School.",
  "/student-reviews",
);

export default function StudentReviewsPage() {
  return (
    <main id="main-content">
      <StudentReviewShowcase />
    </main>
  );
}
