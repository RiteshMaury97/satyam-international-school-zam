import { NextRequest, NextResponse } from "next/server";
import { requirePermission } from "@/lib/admin-rbac";
import { auditAdminAction } from "@/lib/admin-audit";
import { notify } from "@/lib/notifications/service";
import { resolveSocialUrl } from "@/lib/social/adapters";
import {
  deleteSocialPost,
  listSocialPosts,
  saveSocialPost,
} from "@/lib/services/socialPosts";
import type { SocialPost } from "@/lib/social/types";
import { revalidatePath, revalidateTag } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { deleteImageKitFile } from "@/lib/imagekit";

export const runtime = "nodejs";
export async function GET() {
  const auth = await requirePermission("socialPosts.view");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  return NextResponse.json({ posts: await listSocialPosts() });
}
export async function POST(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as
    | (Partial<SocialPost> & { url?: string; id?: string; action?: string })
    | null;
  if (!body)
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (body.action === "resolve") {
    const auth = await requirePermission("socialPosts.create");
    if ("status" in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    try {
      return NextResponse.json(resolveSocialUrl(String(body.url || "")));
    } catch (e) {
      return NextResponse.json(
        { error: e instanceof Error ? e.message : "Invalid URL." },
        { status: 400 },
      );
    }
  }
  const permission =
    body.status === "published"
      ? "socialPosts.publish"
      : body.id
        ? "socialPosts.edit"
        : "socialPosts.create";
  const auth = await requirePermission(permission);
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    if (body.status && !["draft", "published", "archived"].includes(body.status))
      throw new Error("Choose draft, published, or archived status.");
    if (
      !body.url ||
      !body.title?.trim() ||
      body.title.length > 180 ||
      (body.caption || "").length > 2000
    )
      throw new Error(
        "A post link and title (max 180) are required; caption max is 2000.",
      );
    if (body.thumbnail?.url) {
      const imageUrl = new URL(body.thumbnail.url);
      if (imageUrl.protocol !== "https:" || imageUrl.username || imageUrl.password)
        throw new Error("Thumbnail links must use HTTPS without credentials.");
    }
    const resolved = resolveSocialUrl(body.url);
    const post = await saveSocialPost(
      {
        ...body,
        ...resolved,
        title: body.title.trim(),
        caption: body.caption || "",
        tags: Array.isArray(body.tags)
          ? body.tags
              .filter((x): x is string => typeof x === "string")
              .slice(0, 20)
          : [],
        isPinned: body.isPinned === true,
        sortOrder: Number(body.sortOrder) || 0,
        status: body.status || "draft",
      },
      body.id,
      auth.admin.uid,
    );
    await auditAdminAction(
      auth.admin,
      body.status === "published" ? "social.publish" : "social.save",
      post.id,
      { platform: post.platform, status: post.status },
    );
    if (post.status === "published") {
      await notify({
        type: "social.post_published",
        referenceId: post.id,
        dedupeKey: `social:${post.id}:${post.updatedAt}`,
        actorUid: auth.admin.uid,
      });
      revalidatePath("/social");
      revalidateTag("social-posts");
    }
    return NextResponse.json({ post });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not save post." },
      { status: 400 },
    );
  }
}
export async function DELETE(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id)
    return NextResponse.json(
      { error: "Post ID is required." },
      { status: 400 },
    );
  const auth = await requirePermission("socialPosts.delete");
  if ("status" in auth)
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const ref = getFirebaseAdminFirestore().collection("socialPosts").doc(id);
    const snapshot = await ref.get();
    const asset = (snapshot.data()?.thumbnail || {}) as { fileId?: string };
    if (asset.fileId) await deleteImageKitFile(asset.fileId);
    await deleteSocialPost(id);
    await auditAdminAction(auth.admin, "social.delete", id);
    revalidatePath("/social");
    revalidateTag("social-posts");
    return NextResponse.json({ deleted: true });
  } catch {
    return NextResponse.json(
      { error: "Could not delete post." },
      { status: 500 },
    );
  }
}
