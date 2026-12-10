import { NextResponse } from "next/server";
import {
  authorizeAdminPermission,
  getAdminScopeContext,
} from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { getAdminResource } from "@/lib/admin-resource-registry";
import { getScopedDocuments } from "@/lib/workspace/scope";
import { csvCell, csvExportRowLimit } from "@/lib/csv-export";
import { logActivity } from "@/lib/services/activityLog";

export const runtime = "nodejs";
export async function GET(request: Request) {
  const auth = await authorizeAdminPermission("bookings.export");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const context = await getAdminScopeContext(auth.admin);
    const docs = await getScopedDocuments(
      getFirebaseAdminFirestore()
        .collection("bookings")
        .orderBy("createdAt", "desc")
        .limit(csvExportRowLimit()),
      context,
      getAdminResource("bookings")!,
    );
    const columns = [
      "referenceCode",
      "status",
      "requesterName",
      "phone",
      "email",
      "relationship",
      "studentName",
      "classLevel",
      "topic",
      "authority",
      "slotStart",
      "mode",
    ];
    const csv = [
      columns.map(csvCell).join(","),
      ...docs.map((doc) => {
        const row = doc.data();
        const requester = row.requester as Record<string, unknown>;
        const authority = row.authority as Record<string, unknown>;
        const start =
          row.slotStart &&
          typeof row.slotStart === "object" &&
          "toDate" in row.slotStart
            ? (row.slotStart.toDate as () => Date)().toISOString()
            : "";
        return [
          row.referenceCode,
          row.status,
          requester.name,
          requester.phone,
          requester.email,
          requester.relationship,
          requester.studentName,
          requester.classLevel,
          row.topic,
          authority.name,
          start,
          row.mode,
        ]
          .map(csvCell)
          .join(",");
      }),
    ].join("\r\n");
    await logActivity({
      actor: auth.admin,
      category: "submission",
      action: "booking.exported",
      targetType: "bookings",
      summary: "Exported scoped appointment bookings",
      request,
      metadata: { count: docs.length },
    });
    return new NextResponse(`\uFEFF${csv}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=bookings.csv",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error(
      "Booking export failed:",
      error instanceof Error ? error.name : "unknown",
    );
    return NextResponse.json(
      { error: "Bookings could not be exported." },
      { status: 500 },
    );
  }
}
