import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { notify } from "@/lib/notifications/service";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { careerJobUpdateSchema } from "@/features/careers/schemas";
import { careerEntityRouteIdSchema } from "@/lib/validation/admin-careers";
import { validationErrorResponse } from "@/lib/validation/api-errors";

export const runtime = "nodejs";
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ jobId: string }> },
) {
  const auth = await authorizeAdminPermission("careers.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const params = careerEntityRouteIdSchema.safeParse({ id: (await context.params).jobId });
  if (!params.success) return validationErrorResponse(params.error, "Invalid vacancy ID.", 400);
  const { id: jobId } = params.data;
  try {
    const parsed = careerJobUpdateSchema.safeParse(await request.json());
    if (!parsed.success || !Object.keys(parsed.data).length)
      return NextResponse.json(
        {
          error: parsed.success
            ? "Provide vacancy fields to update."
            : parsed.error.issues[0]?.message,
        },
        { status: 400 },
      );
    const ref = getFirebaseAdminFirestore().collection("careerJobs").doc(jobId);
    if (typeof parsed.data.slug === "string") {
      const existing = await getFirebaseAdminFirestore()
        .collection("careerJobs")
        .where("slug", "==", parsed.data.slug)
        .get();
      if (existing.docs.some((doc) => doc.id !== jobId))
        return NextResponse.json(
          { error: "That vacancy URL is already in use." },
          { status: 409 },
        );
    }
    const previous = await ref.get();
    await ref.update({
      ...parsed.data,
      updatedAt: FieldValue.serverTimestamp(),
    });
    await auditAdminAction(auth.admin, "career.job.updated", jobId);
    const beforeJob = previous.data() ?? {};
    if (parsed.data.status === "published" && beforeJob.status !== "published") void notify({ type: "career.job_published", referenceId: jobId, dedupeKey: `career-job-published:${jobId}`, actorUid: auth.admin.uid });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Career job update failed:", error);
    return NextResponse.json(
      { error: "Vacancy could not be updated." },
      { status: 500 },
    );
  }
}
export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ jobId: string }> },
) {
  const auth = await authorizeAdminPermission("careers.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const params = careerEntityRouteIdSchema.safeParse({ id: (await context.params).jobId });
  if (!params.success) return validationErrorResponse(params.error, "Invalid vacancy ID.", 400);
  const { id: jobId } = params.data;
  try {
    const ref = getFirebaseAdminFirestore().collection("careerJobs").doc(jobId);
    const applications = await getFirebaseAdminFirestore()
      .collection("careerApplications")
      .where("jobId", "==", jobId)
      .limit(1)
      .get();
    if (!applications.empty) {
      await ref.update({
        status: "closed",
        updatedAt: FieldValue.serverTimestamp(),
      });
      await auditAdminAction(auth.admin, "career.job.archived", jobId);
      return NextResponse.json({ archived: true });
    }
    await ref.delete();
    await auditAdminAction(auth.admin, "career.job.deleted", jobId);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Career job delete failed:", error);
    return NextResponse.json(
      { error: "Vacancy could not be removed." },
      { status: 500 },
    );
  }
}
