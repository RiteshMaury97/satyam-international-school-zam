import { NextRequest, NextResponse } from "next/server";
import type { Query } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getAdminSecuritySettings } from "@/lib/auth/settings";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const db = getFirebaseAdminFirestore();
    const settings = await getAdminSecuritySettings();
    const cutoff = new Date(
      Date.now() - settings.logRetentionDays * 86_400_000,
    );
    async function cleanup(query: Query) {
      let deleted = 0;
      while (true) {
        const snapshot = await query.limit(450).get();
        if (snapshot.empty) break;
        const batch = db.batch();
        snapshot.docs.forEach((doc) => batch.delete(doc.ref));
        await batch.commit();
        deleted += snapshot.size;
        if (snapshot.size < 450) break;
      }
      return deleted;
    }
    const [deletedActivityLogs, deletedChallenges, deletedSessions] =
      await Promise.all([
        cleanup(db.collection("activityLogs").where("createdAt", "<", cutoff)),
        cleanup(
          db.collection("authChallenges").where("expiresAt", "<", Date.now()),
        ),
        cleanup(
          db.collection("adminSessions").where("expiresAt", "<", Date.now()),
        ),
      ]);
    return NextResponse.json({
      deletedActivityLogs,
      deletedChallenges,
      deletedSessions,
    });
  } catch (error) {
    console.error(
      "Security cleanup failed.",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json({ error: "Cleanup failed." }, { status: 500 });
  }
}
