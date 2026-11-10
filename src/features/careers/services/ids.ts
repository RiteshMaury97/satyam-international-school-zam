import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export function privateDigest(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex");
}
export async function reserveApplicationId(
  jobId: string,
  email: string,
): Promise<string | null> {
  const db = getFirebaseAdminFirestore();
  const duplicate = db
    .collection("careerApplicationDedupe")
    .doc(privateDigest(`${jobId}:${email}`));
  const applicationId = `SIS-CAREER-${new Date().getFullYear()}-${randomBytes(5).toString("hex").toUpperCase()}`;
  return db.runTransaction(async (transaction) => {
    const existing = await transaction.get(duplicate);
    if (existing.exists) return null;
    transaction.create(duplicate, { applicationId, createdAt: new Date() });
    return applicationId;
  });
}
