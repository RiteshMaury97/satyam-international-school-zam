import "server-only";

import {
  FieldPath,
  type DocumentData,
  type DocumentSnapshot,
} from "firebase-admin/firestore";
import { unstable_cache } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { isCbseNoticeWithinRetention } from "@/lib/cbse-notice-retention";
import {
  cbseAttachmentSchema,
  CBSE_NOTICE_CLASS_SCOPE,
  type CbseNotice,
  type PublicCbseNotice,
} from "@/lib/cbse-notice-types";

const COLLECTION = "cbse_notices";
const includedClasses = new Set<string>(CBSE_NOTICE_CLASS_SCOPE);

function inClassScope(value: unknown): boolean {
  if (!Array.isArray(value)) return false;
  // Classless notices are general CBSE announcements and should be public.
  return (
    value.length === 0 ||
    value.some(
      (schoolClass) =>
        typeof schoolClass === "string" && includedClasses.has(schoolClass),
    )
  );
}

function iso(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (
    value &&
    typeof value === "object" &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return (value.toDate() as Date).toISOString();
  }
  return null;
}

export function serializeCbseNotice(snapshot: DocumentSnapshot): CbseNotice {
  const data = snapshot.data() ?? {};
  return {
    id: snapshot.id,
    noticeId: String(data.noticeId ?? snapshot.id),
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    noticeNumber:
      typeof data.noticeNumber === "string" ? data.noticeNumber : null,
    categories: Array.isArray(data.categories)
      ? data.categories.filter(
          (item): item is string => typeof item === "string",
        )
      : [],
    tags: [
      data.isAutomatic === true ? "CBSE" : "School",
      ...new Set(
        Array.isArray(data.tags)
          ? data.tags.filter(
              (item): item is string =>
                typeof item === "string" &&
                item !== "CBSE" &&
                item !== "School",
            )
          : [],
      ),
    ],
    targetAudience: Array.isArray(data.targetAudience)
      ? data.targetAudience.filter(
          (item): item is string => typeof item === "string",
        )
      : [],
    classes: Array.isArray(data.classes)
      ? data.classes.filter((item): item is string => typeof item === "string")
      : [],
    subjects: Array.isArray(data.subjects)
      ? data.subjects.filter((item): item is string => typeof item === "string")
      : [],
    academicSession:
      typeof data.academicSession === "string" ? data.academicSession : null,
    publicationDate:
      typeof data.publicationDate === "string" ? data.publicationDate : null,
    effectiveDate:
      typeof data.effectiveDate === "string" ? data.effectiveDate : null,
    sourceName: data.isAutomatic === true ? "CBSE" : "School",
    sourcePageUrl: String(data.sourcePageUrl ?? "https://www.cbse.gov.in/"),
    originalNoticeUrl:
      typeof data.originalNoticeUrl === "string"
        ? data.originalNoticeUrl
        : null,
    attachments: Array.isArray(data.attachments)
      ? data.attachments.flatMap((item: unknown) => {
          const attachment = cbseAttachmentSchema.safeParse(item);
          return attachment.success ? [attachment.data] : [];
        })
      : [],
    languages: Array.isArray(data.languages)
      ? data.languages.filter(
          (item): item is string => typeof item === "string",
        )
      : [],
    status:
      data.status === "draft" ||
      data.status === "pending" ||
      data.status === "unpublished"
        ? data.status
        : "published",
    isAutomatic: data.isAutomatic === true,
    isFeatured: data.isFeatured === true,
    isPinned: data.isPinned === true,
    isPublished: data.isPublished === true,
    favoriteCount: Math.max(0, Number(data.favoriteCount ?? 0)),
    expiresAt: iso(data.expiresAt),
    createdAt: iso(data.createdAt),
    updatedAt: iso(data.updatedAt),
    lastCheckedAt: iso(data.lastCheckedAt),
    revisionHistory: Array.isArray(data.revisionHistory)
      ? data.revisionHistory.map((item: unknown) => {
          if (!item || typeof item !== "object" || Array.isArray(item))
            return {};
          const entry = item as Record<string, unknown>;
          return { ...entry, at: iso(entry.at) };
        })
      : [],
    metadata:
      data.metadata &&
      typeof data.metadata === "object" &&
      !Array.isArray(data.metadata)
        ? (data.metadata as Record<string, unknown>)
        : {},
  };
}

function toPublicNotice(notice: CbseNotice): PublicCbseNotice {
  const {
    id,
    noticeId,
    title,
    description,
    noticeNumber,
    categories,
    tags,
    targetAudience,
    classes,
    subjects,
    academicSession,
    publicationDate,
    effectiveDate,
    sourceName,
    sourcePageUrl,
    originalNoticeUrl,
    attachments,
    languages,
    isFeatured,
    isPinned,
  } = notice;
  return {
    id,
    noticeId,
    title,
    description,
    noticeNumber,
    categories,
    tags,
    targetAudience,
    classes,
    subjects,
    academicSession,
    publicationDate,
    effectiveDate,
    sourceName,
    sourcePageUrl,
    originalNoticeUrl,
    attachments,
    languages,
    isFeatured,
    isPinned,
  };
}

export async function getPublicCbseNoticePage(cursor?: string, pageSize = 24) {
  const db = getFirebaseAdminFirestore();
  const query = db
    .collection(COLLECTION)
    .orderBy("publicationDate", "desc")
    .orderBy(FieldPath.documentId(), "desc");
  const pageLimit = Math.min(Math.max(pageSize, 1), 50);
  const eligible: DocumentSnapshot[] = [];
  let scanCursor: DocumentSnapshot | null = null;
  if (cursor) {
    const cursorSnapshot = await db.collection(COLLECTION).doc(cursor).get();
    if (cursorSnapshot.exists) scanCursor = cursorSnapshot;
  }
  let exhausted = false;
  while (eligible.length <= pageLimit && !exhausted) {
    let batchQuery = query.limit(100);
    if (scanCursor) batchQuery = batchQuery.startAfter(scanCursor);
    const batch = await batchQuery.get();
    exhausted = batch.docs.length < 100;
    if (batch.docs.length) scanCursor = batch.docs.at(-1) ?? null;
    for (const document of batch.docs) {
      const data = document.data();
      if (
        data.isPublished === true &&
        data.status === "published" &&
        inClassScope(data.classes) &&
        isCbseNoticeWithinRetention(data, document.createTime)
      )
        eligible.push(document);
      if (eligible.length > pageLimit) break;
    }
  }
  const hasMore = eligible.length > pageLimit;
  const docs = eligible.slice(0, pageLimit);
  return {
    notices: docs.map(serializeCbseNotice).map(toPublicNotice),
    nextCursor: hasMore ? (docs.at(-1)?.id ?? null) : null,
  };
}

export const getPublishedCbseNoticeById = unstable_cache(
  async (noticeId: string): Promise<PublicCbseNotice | null> => {
    if (!/^[a-f0-9]{64}$/.test(noticeId)) return null;
    const snapshot = await getFirebaseAdminFirestore()
      .collection(COLLECTION)
      .doc(noticeId)
      .get();
    if (
      !snapshot.exists ||
      snapshot.data()?.isPublished !== true ||
      snapshot.data()?.status !== "published" ||
      !inClassScope(snapshot.data()?.classes) ||
      !isCbseNoticeWithinRetention(snapshot.data() ?? {}, snapshot.createTime)
    )
      return null;
    return toPublicNotice(serializeCbseNotice(snapshot));
  },
  ["public-cbse-notice"],
  { revalidate: 1800, tags: ["cbse-notices"] },
);
