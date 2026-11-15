import type { Metadata } from "next";
import { PublicCbseDocuments } from "@/features/cbse-curriculum/components/PublicCbseDocuments";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("SIS Syllabus", "Browse published Satyam International School syllabus documents by academic session and class.", "/school-info/cbse-syllabus");

export default function CbseSyllabusPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string; class?: string; section?: string }>;
}) {
  return <PublicCbseDocuments kind="syllabus" searchParams={searchParams} />;
}
