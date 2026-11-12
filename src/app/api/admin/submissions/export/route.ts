import { NextRequest, NextResponse } from "next/server";
import {
  authorizeAnyAdminPermission,
  getAdminScopeContext,
  hasAdminPermission,
} from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  getAdminCollectionName,
  getAdminResource,
  SUBMISSION_COLLECTIONS,
} from "@/lib/admin-resource-registry";
import { getScopedDocuments } from "@/lib/workspace/scope";
import { adminSubmissionQuerySchema } from "@/lib/validation/admin";
import { logActivity } from "@/lib/services/activityLog";

export const runtime = "nodejs";

const exportPermissionByCollection = {
  admissionEnquiries: "submissions.admission.export",
  generalEnquiries: "submissions.enquiries.export",
  parentComplaints: "submissions.complaints.export",
  studentComplaints: "submissions.complaints.export",
  privacyRequests: "submissions.privacy.export",
} as const;

const columns = [
  "id",
  "submissionType",
  "status",
  "createdAt",
  "parentName",
  "name",
  "studentName",
  "classSection",
  "rollNumber",
  "incidentDate",
  "childName",
  "phone",
  "email",
  "subject",
  "category",
  "message",
  "attachment",
] as const;
const quote = (value: unknown) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;
function dateMillis(value: unknown): number {
  if (value instanceof Date) return value.getTime();
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  )
    return (value.toDate() as Date).getTime();
  const parsed = Date.parse(String(value ?? ""));
  return Number.isFinite(parsed) ? parsed : 0;
}

export async function GET(request: NextRequest) {
  const auth = await authorizeAnyAdminPermission(
    Object.values(exportPermissionByCollection),
  );
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  const parsed = adminSubmissionQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );
  if (!parsed.success)
    return NextResponse.json(
      { error: "Export filters are invalid." },
      { status: 400 },
    );
  try {
    const scopeUser = await getAdminScopeContext(auth.admin);
    const requested = parsed.data.type
      ? parsed.data.type === "contactEnquiries"
        ? (["admissionEnquiries", "generalEnquiries"] as const)
        : [parsed.data.type]
      : SUBMISSION_COLLECTIONS;
    const allowed: (typeof SUBMISSION_COLLECTIONS)[number][] = [];
    for (const collection of requested)
      if (
        await hasAdminPermission(
          auth.admin,
          exportPermissionByCollection[collection],
        )
      )
        allowed.push(collection);
    if (!allowed.length)
      return NextResponse.json(
        { error: "Your role cannot export these submissions." },
        { status: 403 },
      );
    const db = getFirebaseAdminFirestore();
    const snapshots = await Promise.all(
      allowed.map((collection) =>
        getScopedDocuments(
          db
            .collection(getAdminCollectionName(collection)!)
            .orderBy("createdAt", "desc"),
          scopeUser,
          getAdminResource(collection)!,
        ),
      ),
    );
    const search = parsed.data.search.toLowerCase();
    const allRows: Record<string, unknown>[] = snapshots.flatMap(
      (docs, index) =>
        docs.map((doc) => {
          const data: Record<string, unknown> = doc.data();
          return { ...data, id: doc.id, submissionType: allowed[index] };
        }),
    );
    const rows = allRows
      .filter(
        (row) =>
          (parsed.data.status === "all" || row.status === parsed.data.status) &&
          (!search ||
            Object.entries(row)
              .filter(([key]) => key !== "hashedIp")
              .some(([, value]) =>
                String(value ?? "")
                  .toLowerCase()
                  .includes(search),
              )),
      )
      .sort((a, b) => dateMillis(b.createdAt) - dateMillis(a.createdAt));
    await logActivity({
      actor: auth.admin,
      category: "submission",
      action: "submission.exported",
      targetType: "submission",
      summary: "Exported scoped submissions",
      request,
      metadata: { count: rows.length },
    });
    const csv = [
      columns.map(quote).join(","),
      ...rows.map((row) =>
        columns
          .map((column) => {
            const value = row[column];
            return quote(
              column === "attachment" &&
                typeof value === "object" &&
                value !== null &&
                "originalName" in value
                ? value.originalName
                : value,
            );
          })
          .join(","),
      ),
    ].join("\r\n");
    return new NextResponse(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=school-submissions.csv",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Submission export failed:", error);
    return NextResponse.json(
      { error: "Submissions could not be exported." },
      { status: 500 },
    );
  }
}
