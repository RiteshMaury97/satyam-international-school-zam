import type { Metadata } from "next";
import { PublicCbseDocuments } from "@/features/cbse-curriculum/components/PublicCbseDocuments";

export const metadata: Metadata = {
  title: "CBSE Syllabus by Class | Satyam International School",
  description:
    "Browse published class-wise syllabus documents by academic session.",
  alternates: { canonical: "/school-info/cbse-syllabus" },
};

export default function CbseSyllabusPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  return <PublicCbseDocuments kind="syllabus" searchParams={searchParams} />;
}
