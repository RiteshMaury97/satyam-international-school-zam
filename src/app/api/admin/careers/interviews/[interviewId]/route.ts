import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import {
  careerEntityRouteIdSchema,
  careerInterviewUpdateSchema,
} from "@/lib/validation/admin-careers";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { getAdminResource } from "@/lib/admin-resource-registry";
import { requireScopedAccess } from "@/lib/workspace/scope";
import { getAdminCollectionName } from "@/lib/admin-resource-registry";

export const runtime = "nodejs";
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ interviewId: string }> },
) {
  const auth = await authorizeAdminPermission("careers.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const params = careerEntityRouteIdSchema.safeParse({
    id: (await context.params).interviewId,
  });
  if (!params.success)
    return validationErrorResponse(params.error, "Invalid interview ID.", 400);
  const { id: interviewId } = params.data;
  try {
    const parsed = careerInterviewUpdateSchema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Check the interview update.",
        },
        { status: 400 },
      );
    const patch = parsed.data;
    const ref = getFirebaseAdminFirestore()
      .collection(getAdminCollectionName("careerInterviews")!)
      .doc(interviewId);
    const before = await ref.get();
    const scopeUser = await getAdminScopeContext(auth.admin);
    if (
      !before.exists ||
      !requireScopedAccess(
        scopeUser,
        getAdminResource("careerInterviews")!.permissionBase,
        before.data() ?? {},
        "ownerUid",
        "B",
      )
    )
      return NextResponse.json(
        { error: "Interview was not found." },
        { status: 404 },
      );
    await ref.update({ ...patch, updatedAt: FieldValue.serverTimestamp() });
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
