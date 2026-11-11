import { notFound } from "next/navigation";
import { getModelPaper, listModelPapers } from "@/lib/services/cbseModelPapers";
import { ModelPaperDetail } from "@/features/cbse-model-papers/components/ModelPaperDetail";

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
