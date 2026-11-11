import type { Metadata } from "next";
import { ModelPaperBrowser } from "@/features/cbse-model-papers/components/ModelPaperBrowser";

export const metadata: Metadata = {
  title: "CBSE Model Papers | Satyam International School",
};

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
