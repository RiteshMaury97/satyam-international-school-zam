import { NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

export const runtime = "nodejs";
export async function GET() {
  const auth = await authorizeAdminPermission("careers.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const db = getFirebaseAdminFirestore();
    const [jobs, apps] = await Promise.all([
      db.collection("careerJobs").get(),
      db.collection("careerApplications").get(),
    ]);
    const byStatus: Record<string, number> = {};
    const byPosition: Record<string, number> = {};
    const byDepartment: Record<string, number> = {};
    const byMonth: Record<string, number> = {};
    for (const doc of apps.docs) {
      const data = doc.data();
      const status = String(data.status || "unknown");
      byStatus[status] = (byStatus[status] || 0) + 1;
      const title = String(data.jobTitle || "Unknown");
      byPosition[title] = (byPosition[title] || 0) + 1;
      const department = String(data.department || "Unknown");
      byDepartment[department] = (byDepartment[department] || 0) + 1;
      const date =
        data.submittedAt instanceof Date ? data.submittedAt : new Date();
      const month = date.toISOString().slice(0, 7);
      byMonth[month] = (byMonth[month] || 0) + 1;
    }
    const today = new Date().toISOString().slice(0, 10);
    const activeVacancies = jobs.docs.filter((doc) => {
      const job = doc.data();
      return (
        job.status === "published" &&
        (!job.startDate || job.startDate <= today) &&
        (!job.closingDate || job.closingDate >= today)
      );
    }).length;
    return NextResponse.json({
      totalApplications: apps.size,
      byStatus,
      byPosition,
      byDepartment,
      byMonth,
      activeVacancies,
      closedVacancies: jobs.docs.filter((doc) => doc.data().status === "closed")
        .length,
    });
  } catch (error) {
    console.error("Career reports failed:", error);
    return NextResponse.json(
      { error: "Reports could not be generated." },
      { status: 500 },
    );
  }
}
