import { NextRequest, NextResponse } from "next/server";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { careerApplicationSearchSchema } from "@/lib/validation/admin-careers";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import {
  getAdminCollectionName,
  getAdminResource,
} from "@/lib/admin-resource-registry";
import { getScopedDocuments } from "@/lib/workspace/scope";

export const runtime = "nodejs";
function iso(value: unknown): string {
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
  const auth = await authorizeAdminPermission("careers.applications.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const params = new URL(request.url).searchParams;
    const parsed = careerApplicationSearchSchema.safeParse(
      Object.fromEntries(params.entries()),
    );
    if (!parsed.success)
      return validationErrorResponse(
        parsed.error,
        "Search or status filter is invalid.",
      );
    const { status, search: rawSearch = "" } = parsed.data;
    let query = getFirebaseAdminFirestore()
      .collection(getAdminCollectionName("careerApplications")!)
      .orderBy("submittedAt", "desc");
    if (status && status !== "all")
      query = query.where("status", "==", status) as typeof query;
    const scopeUser = await getAdminScopeContext(auth.admin);
    const snapshot = await getScopedDocuments(
      query.limit(200),
      scopeUser,
      getAdminResource("careerApplications")!,
    );
    const search = rawSearch.toLowerCase();
    const applications = snapshot
      .map(
        (
          doc,
        ): Record<string, unknown> & {
          id: string;
          submittedAt: string;
          updatedAt: string;
        } => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            submittedAt: iso(data.submittedAt),
            updatedAt: iso(data.updatedAt),
          };
        },
      )
      .filter((item) => {
        const applicant = item.applicant as Record<string, unknown>;
        const assignees = Array.isArray(item.assignedToUid) ? item.assignedToUid : [];
        const assignmentMatch = parsed.data.assignment === "all" ||
          (parsed.data.assignment === "unassigned" ? assignees.length === 0 : assignees.length > 0);
        return (
          assignmentMatch &&
          !search ||
          [
            item.applicationId,
            applicant.fullName,
            applicant.email,
            applicant.phone,
            item.jobTitle,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(search),
          )
        );
      })
      .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt))
      .slice(0, 200);
    return NextResponse.json({ applications, total: applications.length });
  } catch (error) {
    console.error("Career applications list failed:", error);
    return NextResponse.json(
      { error: "Applications could not be loaded." },
      { status: 500 },
    );
  }
}
