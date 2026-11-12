import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { careerApplicationRouteParamsSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { getClientIp, sha256Hex } from "@/lib/server/request";
import { getAdminCollectionName } from "@/lib/admin-resource-registry";

export const runtime = "nodejs";
export async function GET(
  request: Request,
  context: { params: Promise<{ applicationId: string }> },
) {
  try {
    const parsed = careerApplicationRouteParamsSchema.safeParse(
      await context.params,
    );
    if (!parsed.success)
      return validationErrorResponse(
        parsed.error,
        "A valid application ID is required.",
        400,
      );
    const { applicationId } = parsed.data;
    const db = getFirebaseAdminFirestore();
    const rateRef = db
      .collection("careerConfirmationRateLimits")
      .doc(sha256Hex(getClientIp(request)));
    const now = Date.now();
    const allowed = await db.runTransaction(async (tx) => {
      const state = await tx.get(rateRef);
      const start =
        typeof state.data()?.windowStart === "number"
          ? (state.data()!.windowStart as number)
          : now;
      const count =
        typeof state.data()?.count === "number"
          ? (state.data()!.count as number)
          : 0;
      if (!state.exists || now - start > 60 * 60_000) {
        tx.set(rateRef, {
          windowStart: now,
          count: 1,
          updatedAt: FieldValue.serverTimestamp(),
        });
        return true;
      }
      if (count >= 30) return false;
      tx.update(rateRef, {
        count: count + 1,
        updatedAt: FieldValue.serverTimestamp(),
      });
      return true;
    });
    if (!allowed)
      return NextResponse.json(
        { error: "Too many confirmation checks. Try again later." },
        { status: 429, headers: { "Cache-Control": "no-store" } },
      );
    const snapshot = await db
      .collection(getAdminCollectionName("careerApplications")!)
      .where("applicationId", "==", applicationId)
      .limit(1)
      .get();
    if (snapshot.empty)
      return NextResponse.json(
        { error: "Application was not found." },
        { status: 404 },
      );
    const data = snapshot.docs[0].data();
    return NextResponse.json(
      {
        application: {
          applicationId: data.applicationId,
          jobTitle: data.jobTitle,
          status: data.status,
          submittedAt:
            data.submittedAt instanceof Date
              ? data.submittedAt.toISOString()
              : "",
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Career confirmation lookup failed:", error);
    return NextResponse.json(
      { error: "Confirmation could not be loaded." },
      { status: 503 },
    );
  }
}
