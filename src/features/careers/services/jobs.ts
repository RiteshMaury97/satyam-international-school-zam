import "server-only";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import type { CareerJob } from "@/features/careers/types";

function asIso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  )
    return (value.toDate() as Date).toISOString();
  return typeof value === "string" ? value : "";
}
export function serializeJob(
  id: string,
  data: Record<string, unknown>,
): CareerJob {
  return {
    ...data,
    id,
    createdAt: asIso(data.createdAt),
    updatedAt: asIso(data.updatedAt),
  } as CareerJob;
}
export async function listPublishedJobs(): Promise<CareerJob[]> {
  const now = new Date().toISOString().slice(0, 10);
  const snapshot = await getFirebaseAdminFirestore()
    .collection("careerJobs")
    .where("status", "==", "published")
    .get();
  return snapshot.docs
    .map((doc) => serializeJob(doc.id, doc.data()))
    .filter(
      (job) =>
        (!job.startDate || job.startDate <= now) &&
        (!job.closingDate || job.closingDate >= now),
    )
    .sort((a, b) => b.createdAt!.localeCompare(a.createdAt!));
}
export async function getPublicJob(slug: string): Promise<CareerJob | null> {
  const job = (await listPublishedJobs()).find((item) => item.slug === slug);
  return job ?? null;
}
