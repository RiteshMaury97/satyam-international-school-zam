import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const auth = await authorizeAdminPermission("careers");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const body = (await request.json()) as Record<string, unknown>;
    if (
      typeof body.applicationId !== "string" ||
      typeof body.scores !== "object" ||
      body.scores === null
    )
      return NextResponse.json(
        { error: "Application and evaluation scores are required." },
        { status: 400 },
      );
    const scores = body.scores as Record<string, unknown>;
    if (
      Object.values(scores).some(
        (score) => typeof score !== "number" || score < 0 || score > 5,
      )
    )
      return NextResponse.json(
        { error: "Evaluation scores must be between 0 and 5." },
        { status: 400 },
      );
    const ref = getFirebaseAdminFirestore()
      .collection("careerEvaluations")
      .doc();
    await ref.create({
      applicationId: body.applicationId,
      scores,
      comments:
        typeof body.comments === "string" ? body.comments.slice(0, 5000) : "",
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
