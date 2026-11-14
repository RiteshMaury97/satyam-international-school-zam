import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const apply = process.argv.includes("--apply");

async function main() {
  const app =
    getApps()[0] ??
    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(
          /\\n/g,
          "\n",
        ),
      }),
    });
  const db = getFirestore(app);
  const snapshot = await db.collection("siteAnalyticsPages").get();
  const totalViews = snapshot.docs.reduce((sum, document) => {
    const value: unknown = document.get("views");
    return (
      sum +
      (typeof value === "number" && Number.isFinite(value) && value > 0
        ? Math.floor(value)
        : 0)
    );
  }, 0);
  console.log(`Per-page counters: ${snapshot.size}`);
  console.log(
    `Computed site-wide total: ${new Intl.NumberFormat("en-IN").format(totalViews)}`,
  );
  console.log(`Mode: ${apply ? "APPLY" : "DRY RUN (no writes)"}`);
  if (!apply) return;
  await db
    .collection("siteAnalytics")
    .doc("siteTotals")
    .set(
      { totalViews, backfilledAt: new Date(), updatedAt: new Date() },
      { merge: true },
    );
  console.log("Wrote siteAnalytics/siteTotals.totalViews");
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Backfill failed.");
  process.exitCode = 1;
});
