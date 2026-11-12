import { NextResponse } from "next/server";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  getAdminCollectionName,
  getAdminResource,
} from "@/lib/admin-resource-registry";
import { getScopedDocuments } from "@/lib/workspace/scope";

export const runtime = "nodejs";
function iso(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object" && value !== null && "toDate" in value && typeof value.toDate === "function") return (value.toDate() as Date).toISOString();
  if (typeof value === "string") return value;
  return "";
}
export async function GET() {
  const auth = await authorizeAdminPermission("careers.reports.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const db = getFirebaseAdminFirestore();
    const scopeUser = await getAdminScopeContext(auth.admin);
    const [jobs, apps] = await Promise.all([
      db.collection(getAdminCollectionName("careerJobs")!).get(),
      getScopedDocuments(
        db.collection(getAdminCollectionName("careerApplications")!),
        scopeUser,
        getAdminResource("careerApplications")!,
      ),
    ]);
    const byStatus: Record<string, number> = {};
    const byPosition: Record<string, number> = {};
    const byDepartment: Record<string, number> = {};
    const byMonth: Record<string, number> = {};
    const applications = apps.map((doc) => {
      const data = doc.data();
      const applicant = data.applicant && typeof data.applicant === "object" ? data.applicant as Record<string, unknown> : {};
      const qualifications = Array.isArray(applicant.qualifications) ? applicant.qualifications : [];
      const interview = data.interview && typeof data.interview === "object" ? data.interview as Record<string, unknown> : {};
      return {
        id: doc.id,
        applicationId: String(data.applicationId || doc.id),
        applicantName: String(applicant.fullName || "Applicant"),
        jobTitle: String(data.jobTitle || "Unknown"),
        department: String(data.department || "Unknown"),
        status: String(data.status || "unknown"),
        submittedAt: iso(data.submittedAt),
        qualification: qualifications.map((item) => {
          const record = item && typeof item === "object" ? item as Record<string, unknown> : {};
          return [record.qualification, record.specialization].filter(Boolean).join(" ");
        }).filter(Boolean).join(", "),
        interviewDate: String(interview.date || ""),
      };
    });
    for (const doc of apps) {
      const data = doc.data();
      const status = String(data.status || "unknown");
      byStatus[status] = (byStatus[status] || 0) + 1;
      const title = String(data.jobTitle || "Unknown");
      byPosition[title] = (byPosition[title] || 0) + 1;
      const department = String(data.department || "Unknown");
      byDepartment[department] = (byDepartment[department] || 0) + 1;
      const date =
        data.submittedAt &&
        typeof data.submittedAt === "object" &&
        "toDate" in data.submittedAt &&
        typeof data.submittedAt.toDate === "function"
          ? (data.submittedAt.toDate() as Date)
          : data.submittedAt instanceof Date
            ? data.submittedAt
            : new Date(String(data.submittedAt ?? Date.now()));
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
      totalApplications: apps.length,
      totalVacancies: jobs.size,
      applications,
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
