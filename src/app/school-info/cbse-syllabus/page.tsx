import type { Metadata } from "next";
import { PublicCbseDocuments } from "@/features/cbse-curriculum/components/PublicCbseDocuments";

export const metadata: Metadata = {
  title: "SIS Syllabus | Satyam International School",
  description:
    "Browse published SIS syllabus documents by academic session and class.",
  alternates: { canonical: "/school-info/cbse-syllabus" },
};

export default function CbseSyllabusPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string; class?: string; section?: string }>;
}) {
  return <PublicCbseDocuments kind="syllabus" searchParams={searchParams} />;
}
