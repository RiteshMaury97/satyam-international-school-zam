import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { deliverCareerMail } from "@/lib/email/career-notifications";

export const runtime = "nodejs";
export async function GET() {
  const auth = await authorizeAdminPermission("careers");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const snapshot = await getFirebaseAdminFirestore()
      .collection("careerInterviews")
      .orderBy("date", "asc")
      .limit(200)
      .get();
    return NextResponse.json({
      interviews: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
    });
  } catch (error) {
    console.error("Career interviews could not be loaded:", error);
    return NextResponse.json(
      { error: "Interviews could not be loaded." },
      { status: 500 },
    );
  }
}
export async function POST(request: NextRequest) {
  const auth = await authorizeAdminPermission("careers");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const applicationId =
      typeof body.applicationId === "string" ? body.applicationId : "";
    const date = typeof body.date === "string" ? body.date : "";
    const time = typeof body.time === "string" ? body.time : "";
    const mode =
      body.mode === "online" || body.mode === "offline" ? body.mode : "";
    if (!applicationId || !date || !time || !mode)
      return NextResponse.json(
        { error: "Application, date, time and interview mode are required." },
        { status: 400 },
      );
    const db = getFirebaseAdminFirestore();
    const appRef = db.collection("careerApplications").doc(applicationId);
    const snap = await appRef.get();
    if (!snap.exists)
      return NextResponse.json(
        { error: "Application was not found." },
        { status: 404 },
      );
    const interview = {
      date,
      time,
      mode,
      venue: typeof body.venue === "string" ? body.venue.slice(0, 500) : "",
      meetingLink:
        typeof body.meetingLink === "string"
          ? body.meetingLink.slice(0, 1000)
          : "",
      instructions:
        typeof body.instructions === "string"
          ? body.instructions.slice(0, 2000)
          : "",
      interviewers: Array.isArray(body.interviewers)
        ? body.interviewers.slice(0, 10)
        : [],
      createdBy: auth.admin.uid,
      createdAt: new Date().toISOString(),
    };
    const ref = db.collection("careerInterviews").doc();
    await ref.create({
      ...interview,
      applicationId,
      type: body.type === "demo" ? "demo" : "interview",
    });
    await appRef.update({
      interview,
      status: body.type === "demo" ? "demo_scheduled" : "interview_scheduled",
      statusHistory: FieldValue.arrayUnion({
        status: body.type === "demo" ? "demo_scheduled" : "interview_scheduled",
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
        `Dear ${String(applicant.fullName)},\n\nYour ${body.type === "demo" ? "demo class" : "interview"} is scheduled.\nDate: ${date}\nTime: ${time}\nMode: ${mode}\n${interview.venue ? `Venue: ${interview.venue}\n` : ""}${interview.meetingLink ? `Meeting link: ${interview.meetingLink}\n` : ""}${interview.instructions ? `Instructions: ${interview.instructions}\n` : ""}\nSatyam International School Recruitment Team`,
      );
    await auditAdminAction(auth.admin, "career.interview.created", ref.id);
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
