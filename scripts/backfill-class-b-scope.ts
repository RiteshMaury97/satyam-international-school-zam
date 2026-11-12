import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_ADMIN_PROJECT_ID;
const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
  /\\n/g,
  "\n",
);
if (!projectId || !clientEmail || !privateKey)
  throw new Error("Firebase Admin credentials are required.");
const apply = process.argv.includes("--apply");
const collections = [
  "admissionEnquiries",
  "generalEnquiries",
  "parentComplaints",
  "studentComplaints",
  "privacyRequests",
  "careerApplications",
  "careerInterviews",
  "careerEvaluations",
] as const;
const app =
  getApps()[0] ??
  initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
const db = getFirestore(app);

async function run() {
  let totalChanged = 0;
  for (const name of collections) {
    const snapshot = await db.collection(name).get();
    const changes = snapshot.docs.filter((doc) => {
      const data = doc.data();
      return (
        !Array.isArray(data.assignedToUid) || typeof data.createdBy !== "string"
      );
    });
    totalChanged += changes.length;
    console.log(
      `${name}: ${snapshot.size} records, ${changes.length} need backfill`,
    );
    for (const doc of changes) {
      const data = doc.data();
      const patch: Record<string, unknown> = {};
      if (typeof data.createdBy !== "string") patch.createdBy = "public";
      if (!Array.isArray(data.assignedToUid)) patch.assignedToUid = [];
      console.log(`  ${doc.id}: ${JSON.stringify(patch)}`);
      if (apply)
        await doc.ref.update({
          ...patch,
          scopeBackfilledAt: FieldValue.serverTimestamp(),
        });
    }
  }
  console.log(
    `${apply ? "APPLIED" : "DRY RUN"}: ${totalChanged} records would be changed.`,
  );
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
