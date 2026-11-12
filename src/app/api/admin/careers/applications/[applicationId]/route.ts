import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { notify } from "@/lib/notifications/service";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { deliverCareerMail } from "@/lib/email/career-notifications";
import {
  careerApplicationUpdateSchema,
  careerEntityRouteIdSchema,
} from "@/lib/validation/admin-careers";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import {
  getAdminCollectionName,
  getAdminResource,
} from "@/lib/admin-resource-registry";
import { requireScopedAccess } from "@/lib/workspace/scope";

export const runtime = "nodejs";
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ applicationId: string }> },
) {
  const auth = await authorizeAdminPermission("careers.applications.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const params = careerEntityRouteIdSchema.safeParse({
    id: (await context.params).applicationId,
  });
  if (!params.success)
    return validationErrorResponse(
      params.error,
      "Invalid application ID.",
      400,
    );
  const { id: applicationId } = params.data;
  try {
    const db = getFirebaseAdminFirestore();
    const doc = await db
      .collection(getAdminCollectionName("careerApplications")!)
      .doc(applicationId)
      .get();
    const scopeUser = await getAdminScopeContext(auth.admin);
    if (
      !doc.exists ||
      !requireScopedAccess(
        scopeUser,
        "careers.applications",
        doc.data() ?? {},
        "ownerUid",
        "B",
      )
    )
      return NextResponse.json(
        { error: "Application was not found." },
        { status: 404 },
      );
    const [emailLogs, evaluations, interviews] = await Promise.all([
      db
        .collection("careerEmailLogs")
        .where("applicationId", "==", applicationId)
        .get(),
      db
        .collection("careerEvaluations")
        .where("applicationId", "==", applicationId)
        .get(),
      db
        .collection("careerInterviews")
        .where("applicationId", "==", applicationId)
        .get(),
    ]);
    return NextResponse.json({
      application: {
        id: doc.id,
        ...doc.data(),
        emailLogs: emailLogs.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })),
        evaluations: evaluations.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })),
        interviews: interviews.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        })),
      },
    });
  } catch (error) {
    console.error("Career application detail failed:", error);
    return NextResponse.json(
      { error: "Application details could not be loaded." },
      { status: 500 },
    );
  }
}
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ applicationId: string }> },
) {
  const auth = await authorizeAdminPermission("careers.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const params = careerEntityRouteIdSchema.safeParse({
    id: (await context.params).applicationId,
  });
  if (!params.success)
    return validationErrorResponse(
      params.error,
      "Invalid application ID.",
      400,
    );
  const { id: applicationId } = params.data;
  try {
    const parsed = careerApplicationUpdateSchema.safeParse(
      await request.json(),
    );
    if (!parsed.success)
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Check the application update.",
        },
        { status: 400 },
      );
    const body = parsed.data;
    const ref = getFirebaseAdminFirestore()
      .collection(getAdminCollectionName("careerApplications")!)
      .doc(applicationId);
    const snap = await ref.get();
    const scopeUser = await getAdminScopeContext(auth.admin);
    if (
      !snap.exists ||
      !requireScopedAccess(
        scopeUser,
        getAdminResource("careerApplications")!.permissionBase,
        snap.data() ?? {},
        "ownerUid",
        "B",
      )
    )
      return NextResponse.json(
        { error: "Application was not found." },
        { status: 404 },
      );
    const current = snap.data()!;
    const update: Record<string, unknown> = {
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (body.status) {
      update.status = body.status;
      update.statusHistory = FieldValue.arrayUnion({
        status: body.status,
        changedAt: new Date().toISOString(),
        by: auth.admin.email || auth.admin.uid,
      });
    }
    if (body.notes !== undefined) update.notes = body.notes;
    if (body.interview && typeof body.interview === "object")
      update.interview = body.interview;
    if (
      body.status === undefined &&
      body.notes === undefined &&
      !body.interview
    )
      return NextResponse.json(
        { error: "No valid application updates were provided." },
        { status: 400 },
      );
    await ref.update(update);
    await auditAdminAction(
      auth.admin,
      "career.application.updated",
      applicationId,
    );
    if (body.status && body.status !== current.status)
      void notify({
        type: "career.status_changed",
        referenceId: applicationId,
        dedupeKey: `career-status:${applicationId}:${body.status}`,
        actorUid: auth.admin.uid,
      });
    if (body.status) {
      const applicant = current.applicant as Record<string, unknown>;
      if (typeof applicant.email === "string") {
        const label = body.status.replaceAll("_", " ");
        await deliverCareerMail(
          applicationId,
          "status_update",
          applicant.email,
          `Application update – ${current.jobTitle}`,
          `Dear ${String(applicant.fullName)},\n\nYour application for ${String(current.jobTitle)} has been updated. Current status: ${label}.\n\nThe recruitment team will contact you regarding next steps.\n\nSatyam International School Recruitment Team`,
        );
      }
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Career application update failed:", error);
    return NextResponse.json(
      { error: "Application could not be updated." },
      { status: 500 },
    );
  }
}
