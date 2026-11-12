import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
if (!projectId || !clientEmail || !privateKey) throw new Error("Firebase Admin credentials are required.");
const apply = process.argv.includes("--apply");
const app = getApps()[0] ?? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const db = getFirestore(app);
async function run() {
  const snapshot = await db.collection("cbse_notice_favorites").get();
  let migrated = 0;
  for (const doc of snapshot.docs) {
    const data = doc.data();
    const uid = typeof data.visitorHash === "string" ? data.visitorHash : "";
    const noticeId = typeof data.noticeId === "string" ? data.noticeId : "";
    if (!uid || !noticeId) {
      console.log(`${doc.id}: skipped (missing visitor hash or notice ID)`);
      continue;
    }
    const target = db.collection("users").doc(uid).collection("cbseNoticeFavorites").doc(noticeId);
    migrated++;
    console.log(`${doc.id}: users/${uid}/cbseNoticeFavorites/${noticeId}`);
    if (apply) await db.runTransaction(async (tx) => {
      const existing = await tx.get(target);
      if (!existing.exists) tx.create(target, { noticeId, createdAt: data.createdAt ?? FieldValue.serverTimestamp() });
      tx.delete(doc.ref);
    });
  }
  console.log(`${apply ? "APPLIED" : "DRY RUN"}: ${migrated} favorites would move; ${snapshot.size - migrated} invalid records skipped.`);
}
run().catch((error) => { console.error(error); process.exitCode = 1; });
