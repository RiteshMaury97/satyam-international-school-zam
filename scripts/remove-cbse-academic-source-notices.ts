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
const sourceHost = "cbseacademic.nic.in";
const apply = process.argv.includes("--apply");
const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
  /\\n/g,
  "\n",
);

if (!projectId || !clientEmail || !privateKey) {
  throw new Error(
    "Firebase Admin credentials are missing from the environment.",
  );
}

const app =
  getApps()[0] ??
  initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const db = getFirestore(app);

function cameFromAcademicSource(data: FirebaseFirestore.DocumentData): boolean {
  const metadata =
    data.metadata && typeof data.metadata === "object" ? data.metadata : {};
  const sources: unknown[] = [
    data.sourcePageUrl,
    metadata.listingUrl,
    ...(Array.isArray(metadata.sources) ? metadata.sources : []),
  ];
  return sources.some((value) => {
    if (typeof value !== "string") return false;
    try {
      const hostname = new URL(value).hostname.toLowerCase();
      return hostname === sourceHost || hostname.endsWith(`.${sourceHost}`);
    } catch {
      return false;
    }
  });
}

async function main() {
  const collection = db.collection(collectionName);
  let cursor: QueryDocumentSnapshot | undefined;
  let scanned = 0;
  let matched = 0;
  let protectedByFavorite = 0;
  let deleted = 0;

  while (true) {
    let query = collection.orderBy(FieldPath.documentId()).limit(100);
    if (cursor) query = query.startAfter(cursor);
    const page = await query.get();
    if (page.empty) break;
    cursor = page.docs.at(-1);
    scanned += page.size;

    const candidates = page.docs.filter((doc) =>
      cameFromAcademicSource(doc.data()),
    );
    matched += candidates.length;
    for (let start = 0; start < candidates.length; start += 20) {
      const batch = candidates.slice(start, start + 20);
      const outcomes = await Promise.all(
        batch.map((candidate) =>
          db.runTransaction(async (transaction) => {
            const ref = collection.doc(candidate.id);
            const tombstoneRef = db
              .collection("cbse_notice_tombstones")
              .doc(candidate.id);
            const [fresh, tombstone] = await Promise.all([
              transaction.get(ref),
              transaction.get(tombstoneRef),
            ]);
            if (!fresh.exists || tombstone.exists) return "skipped" as const;
            const data = fresh.data() ?? {};
            if (!cameFromAcademicSource(data)) return "skipped" as const;
            if (Number(data.favoriteCount ?? 0) > 0)
              return "protected" as const;
            if (!apply) return "matched" as const;
            transaction.set(tombstoneRef, {
              noticeId: candidate.id,
              reason: "removed-cbse-academic-source",
              deletedAt: FieldValue.serverTimestamp(),
            });
            transaction.delete(ref);
            return "deleted" as const;
          }),
        ),
      );
      for (const outcome of outcomes) {
        if (outcome === "protected") protectedByFavorite += 1;
        if (outcome === "deleted") deleted += 1;
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        projectId,
        sourceHost,
        mode: apply ? "apply" : "dry-run",
        scanned,
        matched,
        protectedByFavorite,
        deleted,
      },
      null,
      2,
    ),
  );
}

void main();
