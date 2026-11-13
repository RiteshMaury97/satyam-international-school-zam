import { NextRequest, NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-auth";
import { getAdminAccess } from "@/lib/admin-rbac";
import { auditAdminAction } from "@/lib/admin-audit";
import {
  authorizedWidget,
  exportableSourceLabels,
  loadSection,
} from "@/features/dashboard/analytics";
import { analyticsQuerySchema } from "@/features/dashboard/schemas";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ section: string }> },
) {
  const session = await verifyAdminSession();
  if (!session)
    return NextResponse.json(
      { error: "Your administrator session has expired." },
      { status: 401 },
    );
  const { section } = await context.params;
  const access = await getAdminAccess(session);
  const widget = await authorizedWidget(session, section, access);
  if (!widget)
    return NextResponse.json(
      { error: "Your role does not allow this dashboard section." },
      { status: 403 },
    );
  const query = analyticsQuerySchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams),
  );
  if (!query.success)
    return NextResponse.json(
      { error: "Choose a valid date range or filter." },
      { status: 400 },
    );
  const isCsv = request.nextUrl.searchParams.get("export") === "csv";
  const exportableLabels = isCsv
    ? await exportableSourceLabels(session, widget, access)
    : [];
  if (isCsv) {
    if (!exportableLabels.length)
      return NextResponse.json(
        { error: "Your role does not allow CSV export for this section." },
        { status: 403 },
      );
  }
  try {
    if (widget.id === "security" || widget.id === "privacy") {
      await auditAdminAction(session, "analytics.section_accessed", widget.id, {
        section: widget.id,
      });
    }
    const report = await loadSection(
      session,
      widget,
      query.data,
      access,
      isCsv,
    );
    if (isCsv) {
      const exportRows = report.rows.filter((row) =>
        exportableLabels.includes(row.source),
      );
      const csv = [
        "Source,Record ID,Status,Created at",
        ...exportRows.map((row) =>
          [row.source, row.id, row.status, row.createdAt]
            .map((value) => `"${value.replaceAll('"', '""')}"`)
            .join(","),
        ),
      ].join("\r\n");
      await auditAdminAction(session, "analytics.csv_exported", widget.id, {
        rows: exportRows.length,
      });
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename=${widget.id}-analytics.csv`,
          "Cache-Control": "private, no-store",
        },
      });
    }
    return NextResponse.json(report, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error(`Analytics section ${section} could not be loaded:`, error);
    return NextResponse.json(
      { error: "This analytics section could not be loaded." },
      { status: 500 },
    );
  }
}
