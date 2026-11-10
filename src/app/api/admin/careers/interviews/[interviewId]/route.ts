import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";

export const runtime = "nodejs";
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ interviewId: string }> },
) {
  const auth = await authorizeAdminPermission("careers");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { interviewId } = await context.params;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const allowed = [
      "date",
      "time",
      "mode",
      "venue",
      "meetingLink",
      "instructions",
      "interviewers",
      "feedback",
      "result",
    ];
    const patch = Object.fromEntries(
      Object.entries(body).filter(([key]) => allowed.includes(key)),
    );
    if (!Object.keys(patch).length)
      return NextResponse.json(
        { error: "Provide interview fields to update." },
        { status: 400 },
      );
    await getFirebaseAdminFirestore()
      .collection("careerInterviews")
      .doc(interviewId)
      .update({ ...patch, updatedAt: FieldValue.serverTimestamp() });
    await auditAdminAction(auth.admin, "career.interview.updated", interviewId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Career interview update failed:", error);
    return NextResponse.json(
      { error: "Interview could not be updated." },
      { status: 500 },
    );
  }
}
