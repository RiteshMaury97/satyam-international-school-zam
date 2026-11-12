import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
if (!projectId || !clientEmail || !privateKey) throw new Error("Firebase Admin credentials are required.");
const apply = process.argv.includes("--apply");
const app = getApps()[0] ?? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const db = getFirestore(app);
const specs = [
  { source: "teachers", mirror: "teachersPublic", keep: new Set(["name", "designation", "subjectIds", "photoUrl", "isActive", "createdAt", "updatedAt"]), publish: (d: Record<string, unknown>) => d.isActive !== false },
  { source: "staff", mirror: "staffPublic", keep: new Set(["name", "status", "published", "isPublished", "createdAt", "updatedAt", "order"]), publish: (d: Record<string, unknown>) => d.status === "published" || d.published === true || d.isPublished === true },
] as const;

async function run() {
  for (const spec of specs) {
    const snapshot = await db.collection(spec.source).get();
    let movedRecords = 0;
    for (const doc of snapshot.docs) {
      const data = doc.data();
      const privateFields = Object.fromEntries(Object.entries(data).filter(([key]) => !spec.keep.has(key)));
      const deletions = Object.keys(privateFields);
      if (deletions.length) movedRecords++;
      console.log(`${spec.source}/${doc.id}: move [${deletions.join(", ")}]${spec.publish(data) ? "; publish safe projection" : "; omit inactive/draft projection"}`);
      if (!apply) continue;
      const batch = db.batch();
      if (Object.keys(privateFields).length)
        batch.set(doc.ref.collection("private").doc("details"), privateFields, { merge: true });
      if (deletions.length)
        batch.update(doc.ref, Object.fromEntries(deletions.map((key) => [key, FieldValue.delete()])));
      if (spec.publish(data)) {
        if (spec.source === "teachers") {
          const ids = Array.isArray(data.subjectIds) ? data.subjectIds.map(String) : [];
          const subjectDocs = await Promise.all(ids.map((id) => db.collection("subjects").doc(id).get()));
          batch.set(db.collection(spec.mirror).doc(doc.id), {
            name: String(data.name ?? ""), designation: String(data.designation ?? ""),
            subject: subjectDocs.map((item) => String(item.data()?.name ?? "")).filter(Boolean).join(", "),
            photo: String(data.photoUrl ?? ""),
          });
        } else {
          batch.set(db.collection(spec.mirror).doc(doc.id), {
            name: String(data.name ?? ""), designation: String(data.designation ?? data.role ?? ""),
            subject: String(data.subject ?? data.department ?? ""), photo: String(data.photo ?? data.photoUrl ?? ""),
          });
        }
      } else batch.delete(db.collection(spec.mirror).doc(doc.id));
      await batch.commit();
    }
    console.log(`${spec.source}: ${snapshot.size} records scanned; ${movedRecords} records contain fields to move.`);
  }
  console.log(apply ? "APPLIED" : "DRY RUN ONLY; pass --apply to migrate.");
}
run().catch((error) => { console.error(error); process.exitCode = 1; });
