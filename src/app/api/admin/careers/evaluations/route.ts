import { NextRequest, NextResponse } from "next/server";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { careerEvaluationRequestSchema } from "@/lib/validation/admin-careers";
import { requireScopedAccess } from "@/lib/workspace/scope";
import { getAdminCollectionName } from "@/lib/admin-resource-registry";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const auth = await authorizeAdminPermission("careers.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const parsed = careerEvaluationRequestSchema.safeParse(
      await request.json(),
    );
    if (!parsed.success)
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Check the evaluation scores.",
        },
        { status: 400 },
      );
    const { applicationId, scores, comments } = parsed.data;
    const application = await getFirebaseAdminFirestore()
      .collection(getAdminCollectionName("careerApplications")!)
      .doc(applicationId)
      .get();
    const scopeUser = await getAdminScopeContext(auth.admin);
    if (
      !application.exists ||
      !requireScopedAccess(
        scopeUser,
        "careers.applications",
        application.data() ?? {},
        "ownerUid",
        "B",
      )
    )
      return NextResponse.json(
        { error: "Application was not found." },
        { status: 404 },
      );
    const ref = getFirebaseAdminFirestore()
      .collection(getAdminCollectionName("careerEvaluations")!)
      .doc();
    await ref.create({
      applicationId,
      scores,
      comments,
      evaluator: auth.admin.uid,
      createdBy: auth.admin.uid,
      assignedToUid: Array.isArray(application.data()?.assignedToUid)
        ? application.data()?.assignedToUid
        : [],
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
