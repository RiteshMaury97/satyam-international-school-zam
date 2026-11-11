import type { Metadata } from "next";
import { PublicCbseDocuments } from "@/features/cbse-curriculum/components/PublicCbseDocuments";

export const metadata: Metadata = {
  title: "CBSE Curriculum | Satyam International School",
  description:
    "Browse published CBSE curriculum documents by academic session.",
  alternates: { canonical: "/school-info/cbse-curriculum" },
};

export default function CbseCurriculumPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  return <PublicCbseDocuments kind="curriculum" searchParams={searchParams} />;
}
