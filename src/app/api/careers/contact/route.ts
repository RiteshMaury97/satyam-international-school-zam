import { NextResponse } from "next/server";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";
export async function GET() {
  try {
    const snapshot = await getFirebaseAdminFirestore()
      .collection("settings")
      .doc("site")
      .get();
    const data = snapshot.data() || {};
    return NextResponse.json(
      {
        contact: {
          phone:
            typeof data.contactPhonePrimary === "string"
              ? data.contactPhonePrimary
              : "",
          email: typeof data.contactEmail === "string" ? data.contactEmail : "",
          address:
            typeof data.contactAddress === "string" ? data.contactAddress : "",
        },
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
        },
      },
    );
  } catch (error) {
    console.error("School careers contact details could not be loaded:", error);
    return NextResponse.json(
      { error: "Contact details are temporarily unavailable." },
      { status: 503 },
    );
  }
}
