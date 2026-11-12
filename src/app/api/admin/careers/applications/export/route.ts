import { NextRequest, NextResponse } from "next/server";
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
import { careerApplicationSearchSchema } from "@/lib/validation/admin-careers";
import { logActivity } from "@/lib/services/activityLog";
import { csvCell, csvExportRowLimit } from "@/lib/csv-export";

export const runtime = "nodejs";
function timestamp(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  )
    return (value.toDate() as Date).toISOString();
  return typeof value === "string" ? value : "";
}

export async function GET(request: NextRequest) {
  const auth = await authorizeAdminPermission("careers.applications.export");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const parsed = careerApplicationSearchSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Export filters are invalid." },
      { status: 400 },
    );
  try {
    const scopeUser = await getAdminScopeContext(auth.admin);
    const docs = await getScopedDocuments(
      getFirebaseAdminFirestore()
        .collection(getAdminCollectionName("careerApplications")!)
        .orderBy("submittedAt", "desc"),
      scopeUser,
      getAdminResource("careerApplications")!,
    );
    const search = (parsed.data.search ?? "").toLowerCase();
    const allRows: Record<string, unknown>[] = docs.map((doc) => {
      const data: Record<string, unknown> = doc.data();
      return { ...data, id: doc.id };
    });
    const rows = allRows.filter((app) => {
      const applicant = (app.applicant ?? {}) as Record<string, unknown>;
      return (
        (parsed.data.assignment === "all" ||
          (parsed.data.assignment === "unassigned"
            ? !Array.isArray(app.assignedToUid) || app.assignedToUid.length === 0
            : Array.isArray(app.assignedToUid) && app.assignedToUid.length > 0)) &&
        (!parsed.data.status ||
          parsed.data.status === "all" ||
          app.status === parsed.data.status) &&
        (!search ||
          [
            app.applicationId,
            applicant.fullName,
            applicant.email,
            applicant.phone,
            app.jobTitle,
          ].some((value) =>
            String(value ?? "")
              .toLowerCase()
              .includes(search),
          ))
      );
    });
    const maxRows = csvExportRowLimit();
    const exportRows = rows.slice(0, maxRows);
    const columns = [
      "applicationId",
      "name",
      "position",
      "department",
      "phone",
      "email",
      "status",
      "submittedAt",
    ] as const;
    const csv = [
      columns.map(csvCell).join(","),
      ...exportRows.map((app) => {
        const applicant = (app.applicant ?? {}) as Record<string, unknown>;
        return [
          app.applicationId,
          applicant.fullName,
          app.jobTitle,
          app.department,
          applicant.phone,
          applicant.email,
          app.status,
          timestamp(app.submittedAt),
        ]
          .map(csvCell)
          .join(",");
      }),
    ].join("\r\n");
    await logActivity({
      actor: auth.admin,
      category: "submission",
      action: "career.applications.exported",
      targetType: "careerApplications",
      summary: "Exported scoped career applications",
      request,
      metadata: {
        status: parsed.data.status ?? "all",
        assignment: parsed.data.assignment,
        hasSearch: Boolean(search),
        count: exportRows.length,
      },
    });
    return new NextResponse(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=career-applications.csv",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Career application export failed:", error);
    return NextResponse.json(
      { error: "Applications could not be exported." },
      { status: 500 },
    );
  }
}
