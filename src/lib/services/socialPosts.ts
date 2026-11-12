import "server-only";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import type { SocialPost } from "@/lib/social/types";

const collection = () => getFirebaseAdminFirestore().collection("socialPosts");
export async function listSocialPosts(
  publishedOnly = false,
): Promise<SocialPost[]> {
  const now = new Date().toISOString();
  const snapshot = await collection().get();
  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }) as SocialPost)
    .filter(
      (post) =>
        !publishedOnly ||
        (post.status === "published" &&
          (!post.publishAt || post.publishAt <= now) &&
          (!post.unpublishAt || post.unpublishAt > now)),
    )
    .sort(
      (a, b) =>
        Number(b.isPinned) - Number(a.isPinned) ||
        a.sortOrder - b.sortOrder ||
        (b.postedAt || "").localeCompare(a.postedAt || ""),
    );
}
export async function saveSocialPost(
  data: Partial<SocialPost>,
  id: string | undefined,
  uid: string,
) {
  const ref = id ? collection().doc(id) : collection().doc();
  const existing = id ? await ref.get() : null;
  const dup = await collection().where("url", "==", data.url).get();
  if (dup.docs.some((doc) => doc.id !== id))
    throw new Error("This post link already exists.");
  const record = {
    ...data,
    id: ref.id,
    createdBy: existing?.data()?.createdBy || uid,
    createdAt: existing?.data()?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    viewCount: existing?.data()?.viewCount || 0,
    clickCount: existing?.data()?.clickCount || 0,
  };
  await ref.set(record, { merge: true });
  return record as SocialPost;
}
export async function deleteSocialPost(id: string) {
  await collection().doc(id).delete();
}
export async function incrementSocialPost(
  id: string,
  kind: "viewCount" | "clickCount",
) {
  await collection()
    .doc(id)
    .update({ [kind]: FieldValue.increment(1) });
}
