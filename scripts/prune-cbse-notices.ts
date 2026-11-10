import { loadEnvConfig } from "@next/env";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import {
  FieldPath,
  FieldValue,
  getFirestore,
  type QueryDocumentSnapshot,
} from "firebase-admin/firestore";

loadEnvConfig(process.cwd());

const collectionName = "cbse_notices";
const retentionMs = 7 * 24 * 60 * 60 * 1000;
const includedClasses = new Set([
  "Class 8",
  "Class 9",
  "Class 10",
  "Class 11",
  "Class 12",
]);
const apply = process.argv.includes("--apply");
const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");

if (!projectId || !clientEmail || !privateKey) {
  throw new Error("Firebase Admin credentials are missing from the environment.");
}

const app =
  getApps()[0] ??
  initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const db = getFirestore(app);

function expiresAtMillis(data: FirebaseFirestore.DocumentData): number {
  const explicit = data.expiresAt?.toMillis?.();
  if (typeof explicit === "number") return explicit;
  const imported = data.importedAt?.toMillis?.() ?? data.createdAt?.toMillis?.();
  return typeof imported === "number" ? imported + retentionMs : Infinity;
}

function isInScope(data: FirebaseFirestore.DocumentData): boolean {
  return (
    Array.isArray(data.classes) &&
    data.classes.some(
      (item: unknown) => typeof item === "string" && includedClasses.has(item),
    )
  );
}

async function main() {
  const collection = db.collection(collectionName);
  let cursor: QueryDocumentSnapshot | undefined;
  let scanned = 0;
  let outOfScope = 0;
  let expired = 0;
  let protectedByFavorite = 0;
  let deleted = 0;

  while (true) {
    let query = collection.orderBy(FieldPath.documentId()).limit(100);
    if (cursor) query = query.startAfter(cursor);
    const page = await query.get();
    if (page.empty) break;
    cursor = page.docs.at(-1);
    scanned += page.size;

    const candidates = page.docs.filter((doc) => {
      const data = doc.data();
      return !isInScope(data) || expiresAtMillis(data) <= Date.now();
    });
    for (const batchStart of Array.from(
      { length: Math.ceil(candidates.length / 20) },
      (_, index) => index * 20,
    )) {
      const batch = candidates.slice(batchStart, batchStart + 20);
      const outcomes = await Promise.all(
        batch.map(async (candidate) => {
          const ref = collection.doc(candidate.id);
          const tombstoneRef = db.collection("cbse_notice_tombstones").doc(candidate.id);
          return db.runTransaction(async (transaction) => {
            const [fresh, tombstone] = await Promise.all([
              transaction.get(ref),
              transaction.get(tombstoneRef),
            ]);
            if (!fresh.exists || tombstone.exists) return "skipped" as const;
            const data = fresh.data() ?? {};
            if (isInScope(data) && expiresAtMillis(data) > Date.now())
              return "skipped" as const;
            if (Number(data.favoriteCount ?? 0) > 0)
              return "protected" as const;
            if (!apply) return isInScope(data) ? "expired" as const : "out-of-scope" as const;
            transaction.set(tombstoneRef, {
              noticeId: candidate.id,
              reason: isInScope(data) ? "retention-expired" : "outside-class-scope",
              deletedAt: FieldValue.serverTimestamp(),
            });
            transaction.delete(ref);
            return "deleted" as const;
          });
        }),
      );
      for (const outcome of outcomes) {
        if (outcome === "out-of-scope") outOfScope += 1;
        if (outcome === "expired") expired += 1;
        if (outcome === "protected") protectedByFavorite += 1;
        if (outcome === "deleted") deleted += 1;
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        projectId,
        mode: apply ? "apply" : "dry-run",
        scanned,
        outOfScope,
        expired,
        protectedByFavorite,
        deleted,
      },
      null,
      2,
    ),
  );
}

main().finally(() => app.delete());
