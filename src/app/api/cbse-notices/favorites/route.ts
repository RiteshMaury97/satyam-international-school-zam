import { NextResponse } from "next/server";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  getCbseFavoriteVisitor,
  hashCbseFavoriteVisitor,
} from "@/lib/cbse-notice-favorites";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const visitor = await getCbseFavoriteVisitor();
    const snapshot = await getFirebaseAdminFirestore()
      .collection("users")
      .doc(hashCbseFavoriteVisitor(visitor))
      .collection("cbseNoticeFavorites")
      .limit(500)
      .get();
    const response = NextResponse.json(
      { favorites: snapshot.docs.map((doc) => String(doc.get("noticeId"))) },
      { headers: { "Cache-Control": "no-store" } },
    );
    return response;
  } catch (error) {
    console.error("CBSE notice favorites could not be loaded:", error);
    return NextResponse.json(
      { error: "Favorites are temporarily unavailable." },
      { status: 503 },
    );
  }
}
