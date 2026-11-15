import type { Metadata } from "next";
import { PublicCbseDocuments } from "@/features/cbse-curriculum/components/PublicCbseDocuments";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("CBSE Curriculum", "Browse published CBSE curriculum documents at Satyam International School by academic session.", "/school-info/cbse-curriculum");

export default function CbseCurriculumPage({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  return <PublicCbseDocuments kind="curriculum" searchParams={searchParams} />;
}
