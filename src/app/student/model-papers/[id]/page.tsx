import { notFound } from "next/navigation";
import { getModelPaper, listModelPapers } from "@/lib/services/cbseModelPapers";
import { ModelPaperDetail } from "@/features/cbse-model-papers/components/ModelPaperDetail";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const paper = await getModelPaper(id, true);
  if (!paper) return { title: "Model paper not found | Satyam International School", robots: { index: false, follow: false } };
  const record = paper as Record<string, unknown> & { id: string; title: string; subjectId?: string; sessionId?: string };
  return pageMetadata(
    record.title,
    `${record.title} CBSE model paper from Satyam International School. Browse and download published practice papers for student revision.`,
    `/student/model-papers/${encodeURIComponent(id)}`,
  );
}

export default async function StudentModelPaperPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const paper = await getModelPaper(id, true);
  if (!paper) notFound();
  const record = paper as Record<string, unknown> & {
    id: string;
    title: string;
    subjectId?: string;
    sessionId?: string;
  };
  const relatedResult = await listModelPapers({
    status: "published",
    subjectId: record.subjectId,
    sessionId: record.sessionId,
    pageSize: 7,
  });
  const related = relatedResult.items.filter(
    (item) => item.id !== record.id,
  ) as Array<Record<string, unknown> & { id: string; title: string }>;
  return <ModelPaperDetail paper={record} related={related} />;
}
