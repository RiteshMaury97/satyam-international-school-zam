import { NextRequest, NextResponse } from "next/server";
import {
  FieldPath,
  FieldValue,
  Timestamp,
  type Query,
} from "firebase-admin/firestore";
import { revalidatePath, revalidateTag } from "next/cache";
import { authorizeAdminPermission } from "@/lib/admin-rbac";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { auditAdminAction } from "@/lib/admin-audit";
import { readBoundedJson } from "@/lib/api-security";
import { cbseNoticeEditableSchema } from "@/lib/cbse-notice-types";
import { serializeCbseNotice } from "@/lib/cbse-notice-data";
import { noticeCursorSchema, noticeRouteParamsSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";
import { notify } from "@/lib/notifications/service";

export const runtime = "nodejs";
const COLLECTION = "cbse_notices";
const PAGE_SIZE = 30;

async function count(query: Query) {
  const result = await query.count().get();
  return result.data().count;
}

export async function GET(request: NextRequest) {
  const authorization = await authorizeAdminPermission("cbseNotices.view");
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );

  try {
    const db = getFirebaseAdminFirestore();
    const collection = db.collection(COLLECTION);
    const parsedCursor = noticeCursorSchema.safeParse({ cursor: request.nextUrl.searchParams.get("cursor") || undefined });
    if (!parsedCursor.success) return validationErrorResponse(parsedCursor.error, "Invalid page cursor.", 400);
    const cursor = parsedCursor.data.cursor;
    const snapshotCursor =
      cursor && /^[a-f0-9]{64}$/.test(cursor)
        ? await collection.doc(cursor).get()
        : null;
    let query = collection
      .orderBy("publicationDate", "desc")
      .orderBy(FieldPath.documentId(), "desc");
    if (snapshotCursor?.exists) query = query.startAfter(snapshotCursor);
    const [
      page,
      total,
      published,
      drafts,
      pending,
      exams,
      academics,
      recent,
      syncState,
    ] = await Promise.all([
      query.limit(PAGE_SIZE + 1).get(),
      count(collection),
      count(collection.where("isPublished", "==", true)),
      count(collection.where("status", "==", "draft")),
      count(collection.where("status", "==", "pending")),
      count(collection.where("categories", "array-contains", "Examination")),
      count(collection.where("categories", "array-contains", "Academic")),
      count(
        collection.where(
          "importedAt",
          ">=",
          Timestamp.fromMillis(Date.now() - 7 * 86400000),
        ),
      ),
      db.doc("cbse_sync_control/state").get(),
    ]);
    const hasMore = page.docs.length > PAGE_SIZE;
    const docs = hasMore ? page.docs.slice(0, PAGE_SIZE) : page.docs;
    const state = syncState.data() ?? {};
    return NextResponse.json({
      notices: docs.map(serializeCbseNotice),
      nextCursor: hasMore ? (docs.at(-1)?.id ?? null) : null,
      counts: { total, published, drafts, pending, exams, academics, recent },
      sync: {
        running: state.running === true,
        lastStatus:
          typeof state.lastStatus === "string" ? state.lastStatus : null,
        lastCompletedAt:
          state.lastCompletedAt?.toDate?.().toISOString?.() ?? null,
        lastSuccessfulAt:
          state.lastSuccessfulAt?.toDate?.().toISOString?.() ?? null,
        lastImported: Number(state.lastImported ?? 0),
        lastUpdated: Number(state.lastUpdated ?? 0),
        lastUnchanged: Number(state.lastUnchanged ?? 0),
        lastSourceResults: Array.isArray(state.lastSourceResults)
          ? state.lastSourceResults
          : [],
        failedSources: Array.isArray(state.lastFailedSources)
          ? state.lastFailedSources
          : [],
      },
    });
  } catch (error) {
    console.error("CBSE notices could not be loaded:", error);
    return NextResponse.json(
      { error: "CBSE notices could not be loaded." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  let body: unknown;
  try {
    body = await readBoundedJson(request);
  } catch {
    return NextResponse.json(
      { error: "Provide valid notice data." },
      { status: 400 },
    );
  }
  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof (body as Record<string, unknown>).id !== "string"
  )
    return NextResponse.json(
      { error: "A notice ID is required." },
      { status: 400 },
    );
  const input = body as Record<string, unknown>;
  if (!/^[a-f0-9]{64}$/.test(input.id as string))
    return NextResponse.json(
      { error: "The notice ID is invalid." },
      { status: 400 },
    );
  const parsed = cbseNoticeEditableSchema.safeParse(input.notice);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Review the notice fields and try again." },
      { status: 400 },
    );
  const edited = parsed.data;
  const authorization = await authorizeAdminPermission("cbseNotices.edit");
  if ("status" in authorization) return NextResponse.json({ error: authorization.error }, { status: authorization.status });
  const ref = getFirebaseAdminFirestore()
    .collection(COLLECTION)
    .doc(input.id as string);
  try {
    const snapshot = await ref.get();
    if (!snapshot.exists)
      return NextResponse.json(
        { error: "The CBSE notice was not found." },
        { status: 404 },
      );
    const current = snapshot.data() ?? {};
    if (current.status !== edited.status && (current.status === "published" || edited.status === "published" || edited.status === "unpublished")) {
      const publishAuthorization = await authorizeAdminPermission("cbseNotices.publish");
      if ("status" in publishAuthorization) return NextResponse.json({ error: publishAuthorization.error }, { status: publishAuthorization.status });
    }
    const sourceTag = current.isAutomatic === true ? "CBSE" : "School";
    const tags = [
      sourceTag,
      ...new Set(edited.tags.filter((tag) => tag !== "CBSE" && tag !== "School")),
    ];
    const mutableKeys = [
      "title",
      "description",
      "noticeNumber",
      "categories",
      "tags",
      "targetAudience",
      "classes",
      "subjects",
      "academicSession",
      "publicationDate",
      "effectiveDate",
      "attachments",
      "languages",
    ] as const;
    const changed = mutableKeys.filter(
      (key) =>
        JSON.stringify(current[key] ?? null) !==
        JSON.stringify(edited[key] ?? null),
    );
    const adminOnlyChanged = (
      ["status", "isFeatured", "isPinned"] as const
    ).filter((key) => current[key] !== edited[key]);
    const manualFields = new Set(
      Array.isArray(current.manualFields)
        ? current.manualFields.filter(
            (field): field is string => typeof field === "string",
          )
        : [],
    );
    changed.forEach((key) => manualFields.add(key));
    const changedFields = [...changed, ...adminOnlyChanged];
    const history = Array.isArray(current.revisionHistory)
      ? current.revisionHistory.slice(-49)
      : [];
    history.push({
      at: new Date(),
      action: "admin-edited",
      actorUid: authorization.admin.uid,
      actorEmail: authorization.admin.email ?? "",
      changedFields,
      previous: Object.fromEntries(
        changedFields.map((key) => [key, current[key] ?? null]),
      ),
    });
    await ref.update({
      ...edited,
      tags,
      isPublished: edited.status === "published",
      manualFields: [...manualFields],
      revisionHistory: history,
      updatedAt: FieldValue.serverTimestamp(),
    });
    await auditAdminAction(
      authorization.admin,
      "cbse-notice.updated",
      input.id as string,
      { status: edited.status, changedFields: changedFields.length },
    );
    if (edited.status === "published" && current.status !== "published") void notify({ type: "cbse.notice_published", referenceId: input.id as string, dedupeKey: `cbse-publish:${input.id}`, actorUid: authorization.admin.uid });
    else if (changedFields.length && edited.status === "published") void notify({ type: "cbse.notice_updated", referenceId: input.id as string, dedupeKey: `cbse-update:${input.id}:${Date.now()}`, actorUid: authorization.admin.uid });
    revalidateTag("cbse-notices");
    revalidatePath("/cbse-notices");
    revalidatePath(`/cbse-notices/${input.id as string}`);
    return NextResponse.json({ saved: true });
  } catch (error) {
    console.error("CBSE notice could not be updated:", error);
    return NextResponse.json(
      { error: "The CBSE notice could not be updated." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: NextRequest) {
  const authorization = await authorizeAdminPermission("cbseNotices.delete");
  if ("status" in authorization)
    return NextResponse.json(
      { error: authorization.error },
      { status: authorization.status },
    );
  const parsedId = noticeRouteParamsSchema.safeParse({ noticeId: request.nextUrl.searchParams.get("id") });
  if (!parsedId.success) return validationErrorResponse(parsedId.error, "A valid notice ID is required.", 400);
  const id = parsedId.data.noticeId;
  try {
    const db = getFirebaseAdminFirestore();
    const ref = db.collection(COLLECTION).doc(id);
    const tombstoneRef = db.collection("cbse_notice_tombstones").doc(id);
    const deletion = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists) return null;
      const data = snapshot.data() ?? {};
      const favoriteCount = Math.max(0, Number(data.favoriteCount ?? 0));
      if (favoriteCount > 0) return { title: String(data.title ?? ""), favoriteCount };
      const noticeTitle = String(data.title ?? "");
      transaction.set(tombstoneRef, {
        noticeId: id,
        title: noticeTitle,
        deletedBy: authorization.admin.uid,
        deletedByEmail: authorization.admin.email ?? "",
        deletedAt: FieldValue.serverTimestamp(),
      });
      transaction.delete(ref);
      return { title: noticeTitle, favoriteCount: 0 };
    });
    if (deletion === null)
      return NextResponse.json(
        { error: "The CBSE notice was not found." },
        { status: 404 },
      );
    if (deletion.favoriteCount > 0)
      return NextResponse.json(
        { error: "Remove this notice from favorites before deleting it." },
        { status: 409 },
      );
    await auditAdminAction(authorization.admin, "cbse-notice.deleted", id, {
      title: deletion.title,
    });
    revalidateTag("cbse-notices");
    revalidatePath("/cbse-notices");
    revalidatePath(`/cbse-notices/${id}`);
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("CBSE notice could not be deleted:", error);
    return NextResponse.json(
      { error: "The CBSE notice could not be deleted." },
      { status: 500 },
    );
  }
}
