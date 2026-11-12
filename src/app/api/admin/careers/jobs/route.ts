import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { notify } from "@/lib/notifications/service";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { careerJobSchema } from "@/features/careers/schemas";
import { serializeJob } from "@/features/careers/services/jobs";
import { careerJobSearchSchema } from "@/lib/validation/admin-careers";
import { validationErrorResponse } from "@/lib/validation/api-errors";

export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  const auth = await authorizeAdminPermission("careers.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const parsedQuery = careerJobSearchSchema.safeParse(Object.fromEntries(new URL(request.url).searchParams.entries()));
    if (!parsedQuery.success) return validationErrorResponse(parsedQuery.error, "Choose a valid vacancy status.");
    const q = parsedQuery.data.status;
    const snapshot = await getFirebaseAdminFirestore()
      .collection("careerJobs")
      .orderBy("updatedAt", "desc")
      .limit(200)
      .get();
    return NextResponse.json({
      jobs: snapshot.docs
        .map((doc) => serializeJob(doc.id, doc.data()))
        .filter((job) => !q || job.status === q),
    });
  } catch (error) {
    console.error("Career jobs admin query failed:", error);
    return NextResponse.json(
      { error: "Vacancies could not be loaded." },
      { status: 500 },
    );
  }
}
export async function POST(request: NextRequest) {
  const auth = await authorizeAdminPermission("careers.manage");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const validation = careerJobSchema.safeParse(await request.json());
    if (!validation.success)
      return NextResponse.json(
        {
          error:
            validation.error.issues[0]?.message || "Check the vacancy details.",
        },
        { status: 400 },
      );
    const db = getFirebaseAdminFirestore();
    const collision = await db
      .collection("careerJobs")
      .where("slug", "==", validation.data.slug)
      .limit(1)
      .get();
    if (!collision.empty)
      return NextResponse.json(
        { error: "That vacancy URL is already in use." },
        { status: 409 },
      );
    const ref = db.collection("careerJobs").doc();
    await ref.create({
      ...validation.data,
      createdBy: auth.admin.uid,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    await auditAdminAction(auth.admin, "career.job.created", ref.id);
    if (validation.data.status === "published") void notify({ type: "career.job_published", referenceId: ref.id, dedupeKey: `career-job-published:${ref.id}`, actorUid: auth.admin.uid });
    return NextResponse.json(
      { job: { ...validation.data, id: ref.id } },
      { status: 201 },
    );
  } catch (error) {
    console.error("Career job create failed:", error);
    return NextResponse.json(
      { error: "Vacancy could not be created." },
      { status: 500 },
    );
  }
}
