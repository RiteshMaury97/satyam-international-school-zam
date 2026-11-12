import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { notify } from "@/lib/notifications/service";
import {
  authorizeAdminPermission,
  authorizeAllAdminPermissions,
} from "@/lib/admin-rbac";
import {
  bulkCreateCbseSyllabi,
  bulkPublishCbseRecords,
  CbseDataError,
  copyCbseRecordsToSession,
  createCbseRecord,
  deleteCbseRecord,
  getSyllabusCompleteness,
  listCbseFileCleanupOrphans,
  listCbseRecords,
  reorderCbseCurricula,
  setCbseRecordFlag,
  updateCbseRecord,
} from "./server";

type Kind = "curriculum" | "syllabus";

function sendError(error: unknown) {
  const status = error instanceof CbseDataError ? error.status : 400;
  const message =
    error instanceof Error ? error.message : "CBSE document request failed.";
  if (!(error instanceof CbseDataError))
    console.error("CBSE curriculum API failed:", error);
  return NextResponse.json({ error: message }, { status });
}

async function readBody(request: NextRequest) {
  try {
    return await request.json();
  } catch {
    throw new CbseDataError("Request body must contain valid JSON.");
  }
}

function permission(
  kind: Kind,
  action: "view" | "create" | "edit" | "delete" | "publish" | "manage",
) {
  const permissionModule =
    kind === "curriculum"
      ? "academics.cbseCurriculum"
      : "academics.cbseSyllabus";
  return `${permissionModule}.${action}` as import("@/lib/permissions").Permission;
}

async function authorize(
  permissions: readonly import("@/lib/permissions").Permission[],
  requireAll = false,
) {
  const result = requireAll
    ? await authorizeAllAdminPermissions(permissions)
    : await authorizeAdminPermission(permissions[0]);
  if ("status" in result)
    return {
      response: NextResponse.json(
        { error: result.error },
        { status: result.status },
      ),
      admin: null,
    };
  return { response: null, admin: result.admin };
}

export async function cbseGET(kind: Kind, request: NextRequest) {
  const action = request.nextUrl.searchParams.get("action");
  const auth = await authorize([
    action === "orphaned-files"
      ? permission(kind, "manage")
      : permission(kind, "view"),
  ]);
  if (auth.response) return auth.response;
  try {
    if (action === "completeness") {
      if (kind !== "syllabus")
        throw new CbseDataError(
          "Completeness is available for syllabus records only.",
        );
      const sessionId = request.nextUrl.searchParams.get("sessionId") || "";
      const classId = request.nextUrl.searchParams.get("classId") || "";
      if (!sessionId || !classId)
        throw new CbseDataError("Choose a session and class.");
      const missingSubjects = await getSyllabusCompleteness(sessionId, classId);
      return NextResponse.json({ missingSubjects });
    }
    if (action === "orphaned-files")
      return NextResponse.json({ items: await listCbseFileCleanupOrphans() });
    return NextResponse.json({
      items: await listCbseRecords(kind, request.nextUrl.searchParams),
    });
  } catch (error) {
    return sendError(error);
  }
}

export async function cbsePOST(kind: Kind, request: NextRequest) {
  try {
    const body = (await readBody(request)) as Record<string, unknown>;
    const required =
      body.action === "create-published"
        ? [permission(kind, "create"), permission(kind, "publish")]
        : [permission(kind, "create")];
    const auth = await authorize(required, body.action === "create-published");
    if (auth.response) return auth.response;
    if (body.action === "copy-to-session") {
      const parsed = z
        .object({
          sourceSessionId: z.string().min(1),
          targetSessionId: z.string().min(1),
        })
        .safeParse(body);
      if (!parsed.success)
        throw new CbseDataError("Choose the source and destination sessions.");
      return NextResponse.json(
        await copyCbseRecordsToSession(
          kind,
          parsed.data.sourceSessionId,
          parsed.data.targetSessionId,
        ),
      );
    }
    if (body.action === "bulk-create") {
      if (kind !== "syllabus")
        throw new CbseDataError(
          "Bulk add is available for syllabus records only.",
        );
      const parsed = z
        .object({
          sessionId: z.string().min(1),
          classId: z.string().min(1).optional(),
          classIds: z.array(z.string().min(1)).min(1).max(15).optional(),
          streamId: z.string().nullable().default(null),
          rows: z.array(z.unknown()).max(100),
        })
        .refine((value) => value.classId || value.classIds?.length, {
          message: "Choose at least one class.",
        })
        .safeParse(body);
      if (!parsed.success)
        throw new CbseDataError(
          "Choose a session and class and add syllabus rows.",
        );
      const result = await bulkCreateCbseSyllabi(
        {
          ...parsed.data,
          classId: parsed.data.classId || parsed.data.classIds![0],
          classIds: parsed.data.classIds || [parsed.data.classId!],
        },
        auth.admin!.email || auth.admin!.uid,
      );
      return NextResponse.json(result, {
        status: result.errors.length ? 400 : 201,
      });
    }
    if (
      !(body.action === "create" || body.action === "create-published") ||
      !("data" in body)
    )
      throw new CbseDataError("Choose a valid create action.");
    const id = await createCbseRecord(
      kind,
      body.data,
      auth.admin!.email || auth.admin!.uid,
      body.action === "create-published",
    );
    if (body.action === "create-published")
      void notify({
        type:
          kind === "syllabus"
            ? "academic.syllabus_published"
            : "academic.curriculum_published",
        referenceId: id,
        dedupeKey: `cbse-record-published:${kind}:${id}`,
        actorUid: auth.admin!.uid,
      });
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    return sendError(error);
  }
}

export async function cbsePATCH(kind: Kind, request: NextRequest) {
  try {
    const body = (await readBody(request)) as Record<string, unknown>;
    const publishing =
      body.action === "bulk-publish" ||
      body.action === "publish" ||
      body.action === "unpublish" ||
      (body.action === "update" && body.publish === true);
    const required =
      body.action === "update" && body.publish === true
        ? [permission(kind, "edit"), permission(kind, "publish")]
        : [publishing ? permission(kind, "publish") : permission(kind, "edit")];
    const auth = await authorize(
      required,
      body.action === "update" && body.publish === true,
    );
    if (auth.response) return auth.response;
    if (body.action === "bulk-publish") {
      const parsed = z
        .object({ ids: z.array(z.string().min(1)).min(1).max(300) })
        .safeParse(body);
      if (!parsed.success)
        throw new CbseDataError("Select records to publish.");
      const result = await bulkPublishCbseRecords(kind, parsed.data.ids);
      if (parsed.data.ids.length)
        void notify({
          type:
            kind === "syllabus"
              ? "academic.syllabus_published"
              : "academic.curriculum_published",
          referenceId: parsed.data.ids[0],
          dedupeKey: `cbse-bulk-publish:${kind}:${parsed.data.ids.slice().sort().join(",")}`,
          digestCount: parsed.data.ids.length,
          actorUid: auth.admin!.uid,
        });
      return NextResponse.json(result);
    }
    if (body.action === "reorder") {
      if (kind !== "curriculum")
        throw new CbseDataError("Only curriculum records can be reordered.");
      const parsed = z
        .array(
          z.object({ id: z.string().min(1), order: z.number().int().min(0) }),
        )
        .max(300)
        .safeParse(body.items);
      if (!parsed.success)
        throw new CbseDataError("The reorder request is invalid.");
      await reorderCbseCurricula(parsed.data);
      return NextResponse.json({ updated: parsed.data.length });
    }
    const parsed = z
      .object({
        action: z.enum([
          "update",
          "publish",
          "unpublish",
          "activate",
          "deactivate",
        ]),
        id: z.string().min(1),
        data: z.unknown().optional(),
        publish: z.boolean().optional(),
      })
      .safeParse(body);
    if (!parsed.success)
      throw new CbseDataError("Choose a valid update action.");
    if (parsed.data.action === "update") {
      if (parsed.data.data === undefined)
        throw new CbseDataError("Enter the updated record.");
      const result = await updateCbseRecord(
        kind,
        parsed.data.id,
        parsed.data.data,
        parsed.data.publish === true,
      );
      if (parsed.data.publish === true)
        void notify({
          type:
            kind === "syllabus"
              ? "academic.syllabus_published"
              : "academic.curriculum_published",
          referenceId: parsed.data.id,
          dedupeKey: `cbse-record-published:${kind}:${parsed.data.id}`,
          actorUid: auth.admin!.uid,
        });
      return NextResponse.json({
        updated: true,
        warning: result.cleanupWarning
          ? "The record was saved, but its replaced ImageKit file could not be deleted. It was added to file cleanup review."
          : undefined,
      });
    } else {
      const flag =
        parsed.data.action === "publish" || parsed.data.action === "unpublish"
          ? "isPublished"
          : "isActive";
      const value =
        parsed.data.action === "publish" || parsed.data.action === "activate";
      await setCbseRecordFlag(kind, parsed.data.id, flag, value);
      if (flag === "isPublished" && value)
        void notify({
          type:
            kind === "syllabus"
              ? "academic.syllabus_published"
              : "academic.curriculum_published",
          referenceId: parsed.data.id,
          dedupeKey: `cbse-record-published:${kind}:${parsed.data.id}`,
          actorUid: auth.admin!.uid,
        });
    }
    return NextResponse.json({ updated: true });
  } catch (error) {
    return sendError(error);
  }
}

export async function cbseDELETE(kind: Kind, request: NextRequest) {
  try {
    const parsed = z
      .object({ id: z.string().min(1) })
      .safeParse(await readBody(request));
    if (!parsed.success) throw new CbseDataError("Choose a record to delete.");
    const auth = await authorize([permission(kind, "delete")]);
    if (auth.response) return auth.response;
    const result = await deleteCbseRecord(kind, parsed.data.id);
    return NextResponse.json({
      deleted: true,
      warning: result.cleanupWarning
        ? "The record was deleted, but its ImageKit file could not be deleted. It was added to file cleanup review."
        : undefined,
    });
  } catch (error) {
    return sendError(error);
  }
}
