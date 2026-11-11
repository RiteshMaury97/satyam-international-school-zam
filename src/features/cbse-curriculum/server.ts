import "server-only";
import { unstable_cache, revalidatePath, revalidateTag } from "next/cache";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  deleteImageKitFile,
  getImageKitEndpoint,
  getImageKitFileDetails,
} from "@/lib/imagekit";
import {
  type CbseDocumentFile,
} from "@/features/academics/schema";
import {
  isCurriculumDuplicate,
  isPublicCbseRecord,
  isSyllabusClassAllowed,
  isStreamAllowedForClass,
  isSyllabusDuplicate,
  makeSessionDraftCopy,
  missingSubjectsForClass,
  omitUntouchedBulkSyllabusRows,
  resolveBulkSyllabusRows,
  resolveClassGroupForClass,
  sanitizeHttpsUrl,
  validateCbseSource,
} from "./validation";

type Kind = "curriculum" | "syllabus";
type AnyRecord = Record<string, unknown>;
const collectionFor = (kind: Kind) =>
  getFirebaseAdminFirestore().collection(
    kind === "curriculum" ? "cbseCurricula" : "cbseSyllabi",
  );

export class CbseDataError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}

async function ensureImageKitFile(file: CbseDocumentFile | null) {
  if (!file) return;
  let endpoint: URL;
  let url: URL;
  try {
    endpoint = new URL(getImageKitEndpoint());
    url = new URL(file.url);
  } catch {
    throw new CbseDataError("The ImageKit file URL is invalid.");
  }
  const basePath = endpoint.pathname.replace(/\/$/, "");
  const requiredFolder = `${basePath}/sis-school/cbse-curriculum/`;
  if (
    url.protocol !== "https:" ||
    url.origin !== endpoint.origin ||
    !url.pathname.startsWith(requiredFolder) ||
    !file.filePath.startsWith("/sis-school/cbse-curriculum/")
  )
    throw new CbseDataError(
      "Upload the document through the approved curriculum upload control.",
    );
  const extension = file.fileName
    .slice(file.fileName.lastIndexOf("."))
    .toLowerCase();
  const expectedMime =
    extension === ".pdf"
      ? "application/pdf"
      : extension === ".doc"
        ? "application/msword"
        : extension === ".docx"
          ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          : "";
  if (expectedMime !== file.mimeType)
    throw new CbseDataError(
      "The uploaded file extension does not match its MIME type.",
    );
  let details;
  try {
    details = await getImageKitFileDetails(file.fileId);
  } catch {
    throw new CbseDataError(
      "The uploaded file could not be verified in ImageKit.",
    );
  }
  if (
    details.fileId !== file.fileId ||
    details.filePath !== file.filePath ||
    details.url !== file.url ||
    details.size !== file.size ||
    String(details.fileTypeExtension || "").toLowerCase() !== extension.slice(1)
  )
    throw new CbseDataError(
      "The uploaded file details do not match the ImageKit record.",
    );
}

async function validateRecord(kind: Kind, value: unknown, id?: string) {
  const parsed = validateCbseSource(kind, value);
  if (!parsed.success)
    throw new CbseDataError(
      parsed.error.issues[0]?.message || "The document record is invalid.",
    );
  const data = parsed.data as AnyRecord & {
    sessionId: string;
    classGroupId?: string;
    classId?: string;
    subjectId?: string;
    streamId: string | null;
    file: CbseDocumentFile | null;
    externalUrl: string;
  };
  if (data.source === "link") {
    const safeUrl = sanitizeHttpsUrl(data.externalUrl);
    if (!safeUrl)
      throw new CbseDataError("Enter a valid HTTPS link without credentials.");
    data.externalUrl = safeUrl;
  }
  await ensureImageKitFile(data.file);

  const db = getFirebaseAdminFirestore();
  const session = await db.collection("sessions").doc(data.sessionId).get();
  if (!session.exists || session.data()?.isActive === false)
    throw new CbseDataError("Select an existing active academic session.");

  if (kind === "curriculum") {
    const group = await db
      .collection("classGroups")
      .doc(data.classGroupId!)
      .get();
    if (!group.exists || group.data()?.isActive === false)
      throw new CbseDataError("Select an existing active Class Group.");
    const groupData = group.data()!;
    if (data.streamId) {
      const stream = await db.collection("streams").doc(data.streamId).get();
      if (!stream.exists || stream.data()?.isActive === false)
        throw new CbseDataError("Select an existing active stream.");
      const classIds = Array.isArray(groupData.classIds)
        ? (groupData.classIds as string[])
        : [];
      const memberClasses = await Promise.all(
        classIds.map((classId) => db.collection("classes").doc(classId).get()),
      );
      if (
        !memberClasses.some((classDoc) =>
          /^class\s+(11|12)$/i.test(String(classDoc.data()?.name || "")),
        )
      )
        throw new CbseDataError(
          "Streams can be selected only for Class 11-12.",
        );
    }
  } else {
    const [classDoc, subjectDoc, groupsSnapshot] = await Promise.all([
      db.collection("classes").doc(data.classId!).get(),
      db.collection("subjects").doc(data.subjectId!).get(),
      db.collection("classGroups").get(),
    ]);
    const classData = classDoc.data();
    if (!classDoc.exists || classData?.isActive === false || !isSyllabusClassAllowed(String(classData?.name || "")))
      throw new CbseDataError("Select an existing active class from Nursery through Class 12.");
    if (!subjectDoc.exists || subjectDoc.data()?.isActive === false)
      throw new CbseDataError("Select an existing active subject.");
    const groups = groupsSnapshot.docs.map((doc) => ({
      id: doc.id,
      name: String(doc.data().name || ""),
      classIds: Array.isArray(doc.data().classIds)
        ? (doc.data().classIds as string[])
        : [],
      isActive: doc.data().isActive !== false,
    }));
    const resolved = resolveClassGroupForClass(data.classId!, String(classData?.name || ""), groups);
    if (resolved) data.classGroupId = resolved.classGroupId;
    else if (/^class\s+(9|10|11|12)$/i.test(String(classData?.name || "")))
      throw new CbseDataError("Classes 9 to 12 must belong to an active Class Group.");
    if (data.streamId) {
      const stream = await db.collection("streams").doc(data.streamId).get();
      if (!stream.exists || stream.data()?.isActive === false)
        throw new CbseDataError("Select an existing active stream.");
      if (
        !isStreamAllowedForClass(String(classData?.name || ""), data.streamId)
      )
        throw new CbseDataError(
          "Streams can be selected only for Class 11 or 12.",
        );
    }
  }

  const records = (await collectionFor(kind).get()).docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
  const duplicate =
    kind === "curriculum"
      ? isCurriculumDuplicate(records, data, id)
      : isSyllabusDuplicate(records, data, id);
  if (duplicate)
    throw new CbseDataError(
      kind === "curriculum"
        ? "A curriculum with this title already exists for the session and Class Group."
        : "A syllabus with this title already exists for the session, class, and subject.",
      409,
    );
  return data;
}

function revalidateCbsePublic() {
  revalidateTag("cbse-curriculum");
  revalidatePath("/school-info/cbse-curriculum");
  revalidatePath("/school-info/cbse-syllabus");
}

async function trackFileCleanup(file: CbseDocumentFile, cause: unknown) {
  const db = getFirebaseAdminFirestore();
  const id = file.fileId.replace(/[^a-zA-Z0-9_-]/g, "_");
  await db
    .collection("cbseDocumentFileCleanup")
    .doc(id)
    .set(
      {
        file,
        error:
          cause instanceof Error ? cause.message : "ImageKit delete failed.",
        updatedAt: new Date().toISOString(),
        status: "pending",
      },
      { merge: true },
    );
}

async function cleanupFileIfUnused(file: CbseDocumentFile | null) {
  if (!file?.fileId) return false;
  const [curricula, syllabi] = await Promise.all([
    getFirebaseAdminFirestore().collection("cbseCurricula").get(),
    getFirebaseAdminFirestore().collection("cbseSyllabi").get(),
  ]);
  const stillUsed = [...curricula.docs, ...syllabi.docs].some(
    (doc) => doc.data().file?.fileId === file.fileId,
  );
  if (stillUsed) return false;
  try {
    await deleteImageKitFile(file.fileId);
    const orphanRef = getFirebaseAdminFirestore()
      .collection("cbseDocumentFileCleanup")
      .doc(file.fileId.replace(/[^a-zA-Z0-9_-]/g, "_"));
    await orphanRef.delete().catch(() => undefined);
  } catch (error) {
    console.error("CBSE document ImageKit cleanup failed:", file.fileId, error);
    await trackFileCleanup(file, error).catch((trackingError) =>
      console.error("CBSE document cleanup tracking failed:", file.fileId, trackingError),
    );
    return true;
  }
  return false;
}

export async function listCbseRecords(kind: Kind, filters: URLSearchParams) {
  const snapshot = await collectionFor(kind).get();
  const keys =
    kind === "curriculum"
      ? ["sessionId", "classGroupId", "streamId"]
      : ["sessionId", "classId", "subjectId", "streamId"];
  const search = (filters.get("search") || "").trim().toLocaleLowerCase();
  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }) as AnyRecord)
    .filter((record) =>
      keys.every(
        (key) => !filters.get(key) || record[key] === filters.get(key),
      ),
    )
    .filter((record) => {
      const status = filters.get("status");
      if (status === "published" && record.isPublished !== true) return false;
      if (status === "draft" && record.isPublished === true) return false;
      if (status === "active" && record.isActive === false) return false;
      if (status === "inactive" && record.isActive !== false) return false;
      return (
        !search ||
        String(record.title || "")
          .toLocaleLowerCase()
          .includes(search)
      );
    })
    .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
}

export async function createCbseRecord(
  kind: Kind,
  input: unknown,
  createdBy: string,
) {
  const data = await validateRecord(kind, input);
  // Creation never publishes. Publication is a separate explicit admin action.
  data.isPublished = false;
  const now = new Date().toISOString();
  const ref = await collectionFor(kind).add({
    ...data,
    createdAt: now,
    updatedAt: now,
    createdBy,
  });
  revalidateCbsePublic();
  return ref.id;
}

export async function updateCbseRecord(kind: Kind, id: string, input: unknown) {
  const ref = collectionFor(kind).doc(id);
  const current = await ref.get();
  if (!current.exists)
    throw new CbseDataError("This record no longer exists.", 404);
  const data = await validateRecord(kind, input, id);
  // Editing metadata cannot implicitly publish or unpublish a record.
  data.isPublished = current.data()?.isPublished === true;
  await ref.set(
    { ...data, updatedAt: new Date().toISOString() },
    { merge: true },
  );
  const oldFile = current.data()?.file as CbseDocumentFile | null | undefined;
  const cleanupWarning = oldFile?.fileId !== data.file?.fileId
    ? await cleanupFileIfUnused(oldFile || null)
    : false;
  revalidateCbsePublic();
  return { cleanupWarning };
}

export async function deleteCbseRecord(kind: Kind, id: string) {
  const ref = collectionFor(kind).doc(id);
  const current = await ref.get();
  if (!current.exists)
    throw new CbseDataError("This record no longer exists.", 404);
  await ref.delete();
  const cleanupWarning = await cleanupFileIfUnused(
    (current.data()?.file as CbseDocumentFile | null) || null,
  );
  revalidateCbsePublic();
  return { cleanupWarning };
}

export async function setCbseRecordFlag(
  kind: Kind,
  id: string,
  flag: "isPublished" | "isActive",
  value: boolean,
) {
  const ref = collectionFor(kind).doc(id);
  if (!(await ref.get()).exists)
    throw new CbseDataError("This record no longer exists.", 404);
  await ref.update({ [flag]: value, updatedAt: new Date().toISOString() });
  revalidateCbsePublic();
}

export async function bulkPublishCbseRecords(kind: Kind, ids: string[]) {
  if (ids.length < 1 || ids.length > 300 || new Set(ids).size !== ids.length)
    throw new CbseDataError("Select between 1 and 300 unique records.");
  const db = getFirebaseAdminFirestore();
  const collectionName = kind === "curriculum" ? "cbseCurricula" : "cbseSyllabi";
  const refs = ids.map((id) => db.collection(collectionName).doc(id));
  const snapshots = await Promise.all(refs.map((ref) => ref.get()));
  if (snapshots.some((snapshot) => !snapshot.exists))
    throw new CbseDataError("One or more selected records no longer exist.", 404);
  const now = new Date().toISOString();
  const batch = db.batch();
  refs.forEach((ref) => batch.update(ref, { isPublished: true, updatedAt: now }));
  await batch.commit();
  revalidateCbsePublic();
  return { published: refs.length };
}

export async function reorderCbseCurricula(
  items: Array<{ id: string; order: number }>,
) {
  const db = getFirebaseAdminFirestore();
  const batch = db.batch();
  for (const item of items) {
    if (!Number.isInteger(item.order) || item.order < 0)
      throw new CbseDataError(
        "Reorder values must be non-negative whole numbers.",
      );
    batch.update(db.collection("cbseCurricula").doc(item.id), {
      order: item.order,
      updatedAt: new Date().toISOString(),
    });
  }
  await batch.commit();
  revalidateCbsePublic();
}

export async function copyCbseRecordsToSession(
  kind: Kind,
  sourceSessionId: string,
  targetSessionId: string,
) {
  const db = getFirebaseAdminFirestore();
  if (sourceSessionId === targetSessionId)
    throw new CbseDataError("Choose a different destination session.");
  const target = await db.collection("sessions").doc(targetSessionId).get();
  if (!target.exists || target.data()?.isActive === false)
    throw new CbseDataError("Choose an existing active destination session.");
  const source = await collectionFor(kind)
    .where("sessionId", "==", sourceSessionId)
    .get();
  const sourceRecords = source.docs.filter(
    (doc) => doc.data().isPublished === true,
  );
  const allTarget = await collectionFor(kind)
    .where("sessionId", "==", targetSessionId)
    .get();
  const targetRecords = allTarget.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  }));
  const now = new Date().toISOString();
  const duplicates: string[] = [];
  const batch = db.batch();
  let copied = 0;
  for (const doc of sourceRecords) {
    const candidate = makeSessionDraftCopy(doc.data(), targetSessionId, now);
    const duplicate =
      kind === "curriculum"
        ? isCurriculumDuplicate(targetRecords, candidate)
        : isSyllabusDuplicate(targetRecords, candidate);
    if (duplicate) {
      duplicates.push(String(doc.data().title || doc.id));
      continue;
    }
    const id = db
      .collection(kind === "curriculum" ? "cbseCurricula" : "cbseSyllabi")
      .doc().id;
    batch.create(collectionFor(kind).doc(id), candidate);
    targetRecords.push({ id, ...candidate });
    copied += 1;
  }
  if (copied) await batch.commit();
  revalidateCbsePublic();
  return {
    copied,
    skippedDuplicates: duplicates,
    filesShareImageKitReference: true,
  };
}

export async function bulkCreateCbseSyllabi(
  input: {
    sessionId: string;
    classId: string;
    classIds?: string[];
    streamId: string | null;
    rows: unknown[];
  },
  createdBy = "",
) {
  const rows = omitUntouchedBulkSyllabusRows(input.rows);
  if (!rows.length) return { created: 0, errors: [] };
  if (rows.length > 100)
    throw new CbseDataError("Add between 1 and 100 syllabus rows.");
  const candidates: Array<{ row: number; data?: AnyRecord; error?: string }> =
    [];
  const classIds = [...new Set(input.classIds?.length ? input.classIds : [input.classId])];
  for (const classId of classIds) {
    for (const [index, row] of rows.entries()) {
      const merged = {
        ...(typeof row === "object" && row !== null ? row : {}),
        sessionId: input.sessionId,
        classId,
        streamId: input.streamId,
        isPublished: false,
      };
      try {
        candidates.push({
          row: index + 1,
          data: await validateRecord("syllabus", merged),
        });
      } catch (error) {
        candidates.push({
          row: index + 1,
          error: `${classId}: ${error instanceof Error ? error.message : "Invalid syllabus row."}`,
        });
      }
    }
  }
  const db = getFirebaseAdminFirestore();
  const existing = (await db.collection("cbseSyllabi").get()).docs.map(
    (doc) => ({ id: doc.id, ...doc.data() }),
  );
  const result = resolveBulkSyllabusRows(candidates, existing);
  if (result.errors.length) return { created: 0, errors: result.errors };
  const batch = db.batch();
  const now = new Date().toISOString();
  result.records.forEach((row) =>
    batch.create(db.collection("cbseSyllabi").doc(), {
      ...row,
      createdAt: now,
      updatedAt: now,
      createdBy,
    }),
  );
  await batch.commit();
  revalidateCbsePublic();
  return { created: result.records.length, errors: [] };
}

export async function getSyllabusCompleteness(
  sessionId: string,
  classId: string,
) {
  const [subjects, syllabi] = await Promise.all([
    getFirebaseAdminFirestore().collection("subjects").get(),
    getFirebaseAdminFirestore().collection("cbseSyllabi").get(),
  ]);
  return missingSubjectsForClass(
    subjects.docs.map((doc) => ({
      id: doc.id,
      name: String(doc.data().name || ""),
      isActive: doc.data().isActive !== false,
    })),
    syllabi.docs.map((doc) => doc.data()),
    sessionId,
    classId,
  );
}

export async function listCbseFileCleanupOrphans() {
  const snapshot = await getFirebaseAdminFirestore()
    .collection("cbseDocumentFileCleanup")
    .get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export const getPublicCbseCurriculum = unstable_cache(
  async (selectedSessionId?: string) => {
    const db = getFirebaseAdminFirestore();
    const [sessions, groups, classes, subjects, streams, curricula, syllabi] =
      await Promise.all([
        db.collection("sessions").get(),
        db.collection("classGroups").get(),
        db.collection("classes").get(),
        db.collection("subjects").get(),
        db.collection("streams").get(),
        db.collection("cbseCurricula").get(),
        db.collection("cbseSyllabi").get(),
      ]);
    const activeSessionIds = new Set(
      sessions.docs.filter((doc) => doc.data().isActive !== false).map((doc) => doc.id),
    );
    const publicCurricula: Array<Record<string, unknown>> = curricula.docs
      .filter(
        (doc) => isPublicCbseRecord(doc.data(), activeSessionIds),
      )
      .map((doc) => ({ id: doc.id, ...doc.data() }));
    const publicSyllabi: Array<Record<string, unknown>> = syllabi.docs
      .filter(
        (doc) => isPublicCbseRecord(doc.data(), activeSessionIds),
      )
      .map((doc) => ({ id: doc.id, ...doc.data() }));
    const publicSessions: Array<Record<string, unknown>> = sessions.docs
      .filter((doc) => doc.data().isActive !== false)
      .map((doc) => ({ id: doc.id, ...doc.data() }) as Record<string, unknown>)
      .sort((a, b) =>
        String(b.name || "").localeCompare(String(a.name || "")),
      );
    const selected = publicSessions.some(
      (session) => session.id === selectedSessionId,
    )
      ? String(selectedSessionId)
      : String(
          publicSessions.find((session) => session.isCurrent)?.id ||
            publicSessions[0]?.id ||
            "",
        );
    const bySession = (items: Array<{ sessionId?: unknown }>) =>
      items.filter((item) => item.sessionId === selected);
    return {
      sessions: publicSessions,
      selectedSessionId: selected,
      curricula: bySession(publicCurricula),
      syllabi: bySession(publicSyllabi),
      classGroups: groups.docs
        .filter((doc) => doc.data().isActive !== false)
        .map((doc) => ({ id: doc.id, ...doc.data() } as Record<string, unknown>)),
      classes: classes.docs
        .filter((doc) => doc.data().isActive !== false)
        .map((doc) => ({ id: doc.id, ...doc.data() } as Record<string, unknown>)),
      subjects: subjects.docs
        .filter((doc) => doc.data().isActive !== false)
        .map((doc) => ({ id: doc.id, ...doc.data() } as Record<string, unknown>)),
      streams: streams.docs
        .filter((doc) => doc.data().isActive !== false)
        .map((doc) => ({ id: doc.id, ...doc.data() } as Record<string, unknown>)),
    };
  },
  ["public-cbse-curriculum-v1"],
  { revalidate: 300, tags: ["cbse-curriculum"] },
);
