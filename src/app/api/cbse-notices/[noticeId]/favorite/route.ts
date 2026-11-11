import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  cbseFavoriteDocumentId,
  getCbseFavoriteVisitor,
  hashCbseFavoriteVisitor,
} from "@/lib/cbse-notice-favorites";
import { noticeRouteParamsSchema } from "@/lib/validation/admin";
import { validationErrorResponse } from "@/lib/validation/api-errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const inputSchema = z.object({ favorite: z.boolean() }).strict();

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ noticeId: string }> },
) {
  const origin = request.headers.get("origin");
  let validOrigin = false;
  try {
    validOrigin = Boolean(origin && new URL(origin).origin === request.nextUrl.origin);
  } catch {
    validOrigin = false;
  }
  if (!validOrigin)
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 },
    );

  const params = noticeRouteParamsSchema.safeParse(await context.params);
  if (!params.success) return validationErrorResponse(params.error, "Invalid notice ID.", 400);
  const { noticeId } = params.data;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid favorite request." },
      { status: 400 },
    );
  }
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) return validationErrorResponse(parsed.error, "Invalid favorite request.", 400);

  try {
    const visitor = await getCbseFavoriteVisitor();
    const visitorHash = hashCbseFavoriteVisitor(visitor);
    const db = getFirebaseAdminFirestore();
    const noticeRef = db.collection("cbse_notices").doc(noticeId);
    const favoriteRef = db
      .collection("cbse_notice_favorites")
      .doc(cbseFavoriteDocumentId(visitor, noticeId));
    const tombstoneRef = db.collection("cbse_notice_tombstones").doc(noticeId);
    const result = await db.runTransaction(async (transaction) => {
      const [notice, favorite] = await Promise.all([
        transaction.get(noticeRef),
        transaction.get(favoriteRef),
      ]);
      if (!notice.exists) return { found: false, favorite: false, deleted: false };

      const currentlyFavorite = favorite.exists;
      if (
        parsed.data.favorite &&
        (notice.get("isPublished") !== true || notice.get("status") !== "published")
      )
        return { found: false, favorite: false, deleted: false };
      if (currentlyFavorite === parsed.data.favorite)
        return { found: true, favorite: currentlyFavorite, deleted: false };

      const currentCount = Math.max(
        0,
        Number(notice.get("favoriteCount") ?? 0),
      );
      const nextCount = parsed.data.favorite
        ? currentCount + 1
        : Math.max(0, currentCount - 1);
      if (parsed.data.favorite) {
        transaction.create(favoriteRef, {
          noticeId,
          visitorHash,
          createdAt: FieldValue.serverTimestamp(),
        });
      } else {
        transaction.delete(favoriteRef);
      }

      const expiresAt = notice.get("expiresAt") as Timestamp | undefined;
      const expired = Boolean(expiresAt && expiresAt.toMillis() <= Date.now());
      const classes = notice.get("classes");
      const inScope = Array.isArray(classes) && classes.some((schoolClass) =>
        ["Class 8", "Class 9", "Class 10", "Class 11", "Class 12"].includes(String(schoolClass)),
      );
      if (!parsed.data.favorite && nextCount === 0 && (expired || !inScope)) {
        transaction.set(tombstoneRef, {
          noticeId,
          reason: inScope ? "retention-expired" : "outside-class-scope",
          deletedAt: FieldValue.serverTimestamp(),
        });
        transaction.delete(noticeRef);
        return { found: true, favorite: false, deleted: true };
      }
      transaction.update(noticeRef, { favoriteCount: nextCount });
      return { found: true, favorite: parsed.data.favorite, deleted: false };
    });

    if (!result.found)
      return NextResponse.json(
        { error: "Published CBSE notice not found." },
        { status: 404 },
      );
    if (result.deleted) {
      revalidateTag("cbse-notices");
      revalidatePath("/cbse-notices");
    }
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("CBSE notice favorite could not be updated:", error);
    return NextResponse.json(
      { error: "Favorite could not be updated." },
      { status: 503 },
    );
  }
}
