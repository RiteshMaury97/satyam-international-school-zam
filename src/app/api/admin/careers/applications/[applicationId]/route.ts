import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { deliverCareerMail } from "@/lib/email/career-notifications";
import type { CareerStatus } from "@/features/careers/types";

export const runtime = "nodejs";
const statuses: CareerStatus[] = [
  "submitted",
  "under_review",
  "shortlisted",
  "interview_scheduled",
  "demo_scheduled",
  "on_hold",
  "selected",
  "rejected",
];
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ applicationId: string }> },
) {
  const auth = await authorizeAdminPermission("careers");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { applicationId } = await context.params;
  try {
    const db = getFirebaseAdminFirestore();
    const doc = await db
      .collection("careerApplications")
      .doc(applicationId)
      .get();
    if (!doc.exists)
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
  const auth = await authorizeAdminPermission("careers");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { applicationId } = await context.params;
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const ref = getFirebaseAdminFirestore()
      .collection("careerApplications")
      .doc(applicationId);
    const snap = await ref.get();
    if (!snap.exists)
      return NextResponse.json(
        { error: "Application was not found." },
        { status: 404 },
      );
    const current = snap.data()!;
    const update: Record<string, unknown> = {
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (
      typeof body.status === "string" &&
      statuses.includes(body.status as CareerStatus)
    ) {
      update.status = body.status;
      update.statusHistory = FieldValue.arrayUnion({
        status: body.status,
        changedAt: new Date().toISOString(),
        by: auth.admin.email || auth.admin.uid,
      });
    }
    if (typeof body.notes === "string")
      update.notes = body.notes.slice(0, 10000);
    if (body.interview && typeof body.interview === "object")
      update.interview = body.interview;
    if (
      typeof body.status !== "string" &&
      typeof body.notes !== "string" &&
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
    if (
      typeof body.status === "string" &&
      statuses.includes(body.status as CareerStatus)
    ) {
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
