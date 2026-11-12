import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { careerEvaluationRequestSchema } from "@/lib/validation/admin-careers";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const auth = await authorizeAdminPermission("careers.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const parsed = careerEvaluationRequestSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check the evaluation scores." }, { status: 400 });
    const { applicationId, scores, comments } = parsed.data;
    const application = await getFirebaseAdminFirestore().collection("careerApplications").doc(applicationId).get();
    if (!application.exists) return NextResponse.json({ error: "Application was not found." }, { status: 404 });
    const ref = getFirebaseAdminFirestore()
      .collection("careerEvaluations")
      .doc();
    await ref.create({
      applicationId,
      scores,
      comments,
      evaluator: auth.admin.uid,
      createdAt: new Date(),
    });
    await auditAdminAction(auth.admin, "career.evaluation.created", ref.id);
    return NextResponse.json({ id: ref.id }, { status: 201 });
  } catch (error) {
    console.error("Career evaluation create failed:", error);
    return NextResponse.json(
      { error: "Evaluation could not be saved." },
      { status: 500 },
    );
  }
}
