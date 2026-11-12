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
import { careerInterviewCreateSchema } from "@/lib/validation/admin-careers";
import {
  getAdminCollectionName,
  getAdminResource,
} from "@/lib/admin-resource-registry";
import { getScopedDocuments, requireScopedAccess } from "@/lib/workspace/scope";

export const runtime = "nodejs";
export async function GET() {
  const auth = await authorizeAdminPermission("careers.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const scopeUser = await getAdminScopeContext(auth.admin);
    const snapshot = await getScopedDocuments(
      getFirebaseAdminFirestore()
        .collection(getAdminCollectionName("careerInterviews")!)
        .orderBy("date", "asc")
        .limit(200),
      scopeUser,
      getAdminResource("careerInterviews")!,
    );
    const db = getFirebaseAdminFirestore();
    const interviewRows = await Promise.all(snapshot.map(async (doc) => {
      const interview = doc.data();
      const applicationId = String(interview.applicationId || "");
      const applicationSnapshot = applicationId
        ? await db.collection(getAdminCollectionName("careerApplications")!).doc(applicationId).get()
        : null;
      const application = applicationSnapshot?.data();
      const canReadApplication = Boolean(
        applicationSnapshot?.exists && application && requireScopedAccess(
          scopeUser,
          getAdminResource("careerApplications")!.permissionBase,
          application,
          "ownerUid",
          "B",
        ),
      );
      const applicant = canReadApplication && application?.applicant && typeof application.applicant === "object"
        ? application.applicant as Record<string, unknown>
        : {};
      return {
        id: doc.id,
        ...interview,
        applicantName: String(applicant.fullName || "Applicant"),
        applicantEmail: String(applicant.email || ""),
        jobTitle: canReadApplication ? String(application?.jobTitle || "") : "",
        department: canReadApplication ? String(application?.department || "") : "",
      };
    }));
    return NextResponse.json({ interviews: interviewRows });
  } catch (error) {
    console.error("Career interviews could not be loaded:", error);
    return NextResponse.json(
      { error: "Interviews could not be loaded." },
      { status: 500 },
    );
  }
}
export async function POST(request: NextRequest) {
  const auth = await authorizeAdminPermission("careers.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const parsed = careerInterviewCreateSchema.safeParse(await request.json());
    if (!parsed.success)
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Check the interview details.",
        },
        { status: 400 },
      );
    const {
      applicationId,
      date,
      time,
      mode,
      type,
      venue,
      meetingLink,
      instructions,
      interviewers,
    } = parsed.data;
    const db = getFirebaseAdminFirestore();
    const appRef = db
      .collection(getAdminCollectionName("careerApplications")!)
      .doc(applicationId);
    const snap = await appRef.get();
    const scopeUser = await getAdminScopeContext(auth.admin);
    if (
      !snap.exists ||
      !requireScopedAccess(
        scopeUser,
        "careers.applications",
        snap.data() ?? {},
        "ownerUid",
        "B",
      )
    )
      return NextResponse.json(
        { error: "Application was not found." },
        { status: 404 },
      );
    const interview = {
      date,
      time,
      mode,
      venue,
      meetingLink,
      instructions,
      interviewers,
      createdBy: auth.admin.uid,
      assignedToUid: Array.isArray(snap.data()?.assignedToUid)
        ? snap.data()?.assignedToUid
        : [],
      createdAt: new Date().toISOString(),
    };
    const ref = db
      .collection(getAdminCollectionName("careerInterviews")!)
      .doc();
    await ref.create({
      ...interview,
      applicationId,
      type,
    });
    await appRef.update({
      interview,
      status: type === "demo" ? "demo_scheduled" : "interview_scheduled",
      statusHistory: FieldValue.arrayUnion({
        status: type === "demo" ? "demo_scheduled" : "interview_scheduled",
        changedAt: new Date().toISOString(),
        by: auth.admin.uid,
      }),
      updatedAt: FieldValue.serverTimestamp(),
    });
    const app = snap.data()!;
    const applicant = app.applicant as Record<string, unknown>;
    if (typeof applicant.email === "string")
      await deliverCareerMail(
        applicationId,
        "interview_schedule",
        applicant.email,
        `Interview scheduled – ${app.jobTitle}`,
        `Dear ${String(applicant.fullName)},\n\nYour ${type === "demo" ? "demo class" : "interview"} is scheduled.\nDate: ${date}\nTime: ${time}\nMode: ${mode}\n${interview.venue ? `Venue: ${interview.venue}\n` : ""}${interview.meetingLink ? `Meeting link: ${interview.meetingLink}\n` : ""}${interview.instructions ? `Instructions: ${interview.instructions}\n` : ""}\nSatyam International School Recruitment Team`,
      );
    await auditAdminAction(auth.admin, "career.interview.created", ref.id);
    void notify({
      type: "career.interview_scheduled",
      referenceId: applicationId,
      dedupeKey: `career-interview:${ref.id}`,
      actorUid: auth.admin.uid,
    });
    void notify({
      type: "career.status_changed",
      referenceId: applicationId,
      dedupeKey: `career-status:${applicationId}:${type}:${ref.id}`,
      actorUid: auth.admin.uid,
    });
    return NextResponse.json(
      { interview: { id: ref.id, ...interview } },
      { status: 201 },
    );
  } catch (error) {
    console.error("Career interview scheduling failed:", error);
    return NextResponse.json(
      { error: "Interview could not be scheduled." },
      { status: 500 },
    );
  }
}
