import { NextResponse } from "next/server";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";

export async function GET() {
  try {
    const db = getFirebaseAdminFirestore();
    const [sessions, classes, subjects, streams] = await Promise.all([
      db.collection("sessions").get(),
      db.collection("classes").get(),
      db.collection("subjects").get(),
      db.collection("streams").get(),
    ]);
    const active = (
      snapshot: FirebaseFirestore.QuerySnapshot,
    ): Array<Record<string, unknown> & { id: string }> =>
      snapshot.docs
        .filter((doc) => doc.data().isActive !== false)
        .map((doc) => ({ id: doc.id, ...doc.data() }));
    return NextResponse.json(
      {
        sessions: active(sessions).sort((a, b) =>
          String(b.name).localeCompare(String(a.name)),
        ),
        classes: active(classes),
        subjects: active(subjects),
        streams: active(streams),
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
        },
      },
    );
  } catch (error) {
    console.error("CBSE model paper filter data failed:", error);
    return NextResponse.json(
      { error: "Academic filters could not be loaded." },
      { status: 503 },
    );
  }
}
