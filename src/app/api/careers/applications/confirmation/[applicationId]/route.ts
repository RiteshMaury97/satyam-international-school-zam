import { NextResponse } from "next/server";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";
export async function GET(
  _request: Request,
  context: { params: Promise<{ applicationId: string }> },
) {
  try {
    const { applicationId } = await context.params;
    const snapshot = await getFirebaseAdminFirestore()
      .collection("careerApplications")
      .where("applicationId", "==", applicationId)
      .limit(1)
      .get();
    if (snapshot.empty)
      return NextResponse.json(
        { error: "Application was not found." },
        { status: 404 },
      );
    const data = snapshot.docs[0].data();
    return NextResponse.json(
      {
        application: {
          applicationId: data.applicationId,
          applicantName: (data.applicant as Record<string, unknown>).fullName,
          jobTitle: data.jobTitle,
          status: data.status,
          submittedAt:
            data.submittedAt instanceof Date
              ? data.submittedAt.toISOString()
              : "",
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Career confirmation lookup failed:", error);
    return NextResponse.json(
      { error: "Confirmation could not be loaded." },
      { status: 503 },
    );
  }
}
