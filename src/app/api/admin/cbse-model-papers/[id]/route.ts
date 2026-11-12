import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { verifyAdminSession } from "@/lib/admin-auth";
import { logActivity } from "@/lib/services/activityLog";
import { notify } from "@/lib/notifications/service";
import {
  deleteModelPaper,
  ModelPaperError,
  setModelPaperPublished,
  updateModelPaper,
} from "@/lib/services/cbseModelPapers";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

async function authorize(
  permission:
    | "academics.modelPapers.edit"
    | "academics.modelPapers.delete"
    | "academics.modelPapers.publish",
) {
  const result = await authorizeAdminPermission(permission);
  return "status" in result
    ? NextResponse.json({ error: result.error }, { status: result.status })
    : null;
}

function errorResponse(error: unknown) {
  const status = error instanceof ModelPaperError ? error.status : 400;
  if (!(error instanceof ModelPaperError))
    console.error("CBSE model paper mutation failed:", error);
  return NextResponse.json(
    {
      error:
        error instanceof Error ? error.message : "Model paper request failed.",
    },
    { status },
  );
}

export async function PATCH(request: NextRequest, { params }: Context) {
  let body: { action?: string; isPublished?: boolean; data?: unknown };
  try {
    body = (await request.json()) as {
      action?: string;
      isPublished?: boolean;
      data?: unknown;
    };
  } catch {
    return errorResponse(
      new ModelPaperError("Enter valid paper update details."),
    );
  }
  const denied = await authorize(
    body.action === "publish" || body.action === "unpublish"
      ? "academics.modelPapers.publish"
      : "academics.modelPapers.edit",
  );
  if (denied) return denied;
  try {
    const { id } = await params;
    if (body.action === "publish" || body.action === "unpublish") {
      await setModelPaperPublished(id, body.action === "publish");
      const actor = await verifyAdminSession();
      if (actor)
        await logActivity({
          actor,
          category: "content",
          action:
            body.action === "publish" ? "record.published" : "record.updated",
          targetType: "cbseModelPaper",
          targetId: id,
          summary:
            body.action === "publish"
              ? "CBSE model paper published"
              : "CBSE model paper unpublished",
          request,
        });
      if (body.action === "publish")
        void verifyAdminSession()
          .then((actor) =>
            notify({
              type: "academic.model_paper_published",
              referenceId: id,
              dedupeKey: `model-paper-published:${id}`,
              actorUid: actor?.uid,
            }),
          )
          .catch((error) =>
            console.error("Model paper notification hook failed:", error),
          );
      return NextResponse.json({ updated: true });
    }
    if (!("data" in body))
      throw new ModelPaperError("Enter the updated paper details.");
    await updateModelPaper(id, body.data);
    const actor = await verifyAdminSession();
    if (actor)
      await logActivity({
        actor,
        category: "content",
        action: "record.updated",
        targetType: "cbseModelPaper",
        targetId: id,
        summary: "CBSE model paper updated",
        request,
      });
    return NextResponse.json({ updated: true });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const denied = await authorize("academics.modelPapers.delete");
  if (denied) return denied;
  try {
    const id = (await params).id;
    await deleteModelPaper(id);
    const actor = await verifyAdminSession();
    if (actor)
      await logActivity({
        actor,
        category: "content",
        action: "record.deleted",
        targetType: "cbseModelPaper",
        targetId: id,
        summary: "CBSE model paper deleted",
        request,
      });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return errorResponse(error);
  }
}
