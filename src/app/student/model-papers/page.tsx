import type { Metadata } from "next";
import { ModelPaperBrowser } from "@/features/cbse-model-papers/components/ModelPaperBrowser";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("CBSE Model Papers", "Browse published CBSE practice and model papers for senior secondary students at Satyam International School.", "/student/model-papers");

export default async function StudentModelPapersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const first = (key: string) =>
    typeof params[key] === "string" ? (params[key] as string) : undefined;
  return (
    <ModelPaperBrowser
      initialFilters={{
        sessionId: first("sessionId"),
        classId: first("classId"),
        subjectId: first("subjectId"),
        paperType: first("paperType"),
        difficulty: first("difficulty"),
        search: first("search"),
        hasMarkingScheme: first("hasMarkingScheme") === "true",
      }}
    />
  );
}
