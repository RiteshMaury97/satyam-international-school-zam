import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import {
  bulkCreateModelPapers,
  createModelPaper,
  listModelPapers,
  ModelPaperError,
} from "@/lib/services/cbseModelPapers";
import { logActivity } from "@/lib/services/activityLog";

export const runtime = "nodejs";

async function authorized(
  permission: "academics.modelPapers.view" | "academics.modelPapers.create",
) {
  const result = await authorizeAdminPermission(permission);
  return "status" in result
    ? NextResponse.json({ error: result.error }, { status: result.status })
    : result.admin;
}

function handle(error: unknown) {
  const status = error instanceof ModelPaperError ? error.status : 400;
  if (!(error instanceof ModelPaperError))
    console.error("CBSE model papers API failed:", error);
  return NextResponse.json(
    {
      error:
        error instanceof Error ? error.message : "Model paper request failed.",
    },
    { status },
  );
}

export async function GET(request: NextRequest) {
  const admin = await authorized("academics.modelPapers.view");
  if (admin instanceof NextResponse) return admin;
  try {
    const p = request.nextUrl.searchParams;
    const status = p.get("status");
    const result = await listModelPapers({
      sessionId: p.get("sessionId") || undefined,
      classId: p.get("classId") || undefined,
      subjectId: p.get("subjectId") || undefined,
      paperType: p.get("paperType") || undefined,
      difficulty: p.get("difficulty") || undefined,
      status: status === "published" || status === "draft" ? status : undefined,
      search: p.get("search") || undefined,
      cursor: p.get("cursor") || undefined,
      pageSize: Number(p.get("pageSize") || 20),
    });
    return NextResponse.json(result, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return handle(error);
  }
}

export async function POST(request: NextRequest) {
  const admin = await authorized("academics.modelPapers.create");
  if (admin instanceof NextResponse) return admin;
  try {
    const body = (await request.json()) as {
      data?: unknown;
      action?: string;
      sessionId?: string;
      classId?: string;
      rows?: unknown[];
    };
    if (body.action === "bulk-create") {
      if (!body.sessionId || !body.classId || !Array.isArray(body.rows))
        throw new ModelPaperError("Choose a session, class, and paper rows.");
      const created = await bulkCreateModelPapers(
        body.sessionId,
        body.classId,
        body.rows,
        admin.email || admin.uid,
      );
      await logActivity({
        actor: admin,
        category: "content",
        action: "record.created",
        targetType: "cbseModelPapers",
        targetId: body.classId,
        summary: "CBSE model papers created in bulk",
        request,
        metadata: { count: created },
      });
      return NextResponse.json({ created }, { status: 201 });
    }
    if (!body || !("data" in body))
      throw new ModelPaperError("Enter the paper details.");
    const id = await createModelPaper(body.data, admin.email || admin.uid);
    await logActivity({
      actor: admin,
      category: "content",
      action: "record.created",
      targetType: "cbseModelPaper",
      targetId: id,
      summary: "CBSE model paper created",
      request,
    });
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    return handle(error);
  }
}
