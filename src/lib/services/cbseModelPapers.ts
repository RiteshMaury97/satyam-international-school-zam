import "server-only";
import { FieldValue, type Query } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  deleteImageKitFile,
  getImageKitEndpoint,
  getImageKitFileDetails,
  uploadImageKitFile,
} from "@/lib/imagekit";
import {
  cbseModelPaperSchema,
  type CbseModelPaperInput,
} from "@/features/cbse-model-papers/schema";

const COLLECTION = "cbseModelPapers";
const MAX_PAGE_SIZE = 50;
export class ModelPaperError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}
export type ModelPaperFilters = {
  sessionId?: string;
  classId?: string;
  subjectId?: string;
  paperType?: string;
  difficulty?: string;
  hasMarkingScheme?: boolean;
  status?: "published" | "draft";
  search?: string;
  cursor?: string;
  pageSize?: number;
};

function withFileUrls(_id: string, data: CbseModelPaperInput) {
  const questionPaper = { ...data.questionPaper };
  const markingScheme = data.markingScheme ? { ...data.markingScheme } : null;
  return {
    ...data,
    titleSearch: data.title.trim().toLocaleLowerCase(),
    questionPaper,
    markingScheme,
    hasMarkingScheme: Boolean(markingScheme),
  };
}

async function normalizeInput(input: unknown, id?: string) {
  const parsed = cbseModelPaperSchema.safeParse(input);
  if (!parsed.success)
    throw new ModelPaperError(
      parsed.error.issues[0]?.message || "Check the paper details.",
    );
  const data = parsed.data;
  const db = getFirebaseAdminFirestore();
  const [session, schoolClass, subject, stream, examType] = await Promise.all([
    db.collection("sessions").doc(data.sessionId).get(),
    db.collection("classes").doc(data.classId).get(),
    db.collection("subjects").doc(data.subjectId).get(),
    data.streamId
      ? db.collection("streams").doc(data.streamId).get()
      : Promise.resolve(null),
    data.examTypeId
      ? db.collection("examTypes").doc(data.examTypeId).get()
      : Promise.resolve(null),
  ]);
  if (!session.exists || session.data()?.isActive === false)
    throw new ModelPaperError("Choose an active academic session.");
  if (!schoolClass.exists || schoolClass.data()?.isActive === false)
    throw new ModelPaperError("Choose an active class.");
  if (!subject.exists || subject.data()?.isActive === false)
    throw new ModelPaperError("Choose an active subject.");
  if (data.streamId && (!stream?.exists || stream.data()?.isActive === false))
    throw new ModelPaperError("Choose an active stream.");
  if (
    data.examTypeId &&
    (!examType?.exists || examType.data()?.isActive === false)
  )
    throw new ModelPaperError("Choose an active exam type.");
  const className = String(schoolClass.data()?.name || "");
  const isSenior = /^class\s+(11|12)$/i.test(className.trim());
  if (data.streamId && !isSenior)
    throw new ModelPaperError("Streams are available only for Class 11 or 12.");
  if (data.solutionVideoUrl) {
    try {
      const video = new URL(data.solutionVideoUrl);
      if (video.protocol !== "https:" || video.username || video.password)
        throw new Error();
    } catch {
      throw new ModelPaperError("Enter a valid HTTPS solution video link.");
    }
  }
  for (const asset of [data.questionPaper, data.markingScheme]) {
    if (asset?.sourceType !== "upload") continue;
    if (!asset.fileId || !asset.url?.startsWith(getImageKitEndpoint()))
      throw new ModelPaperError("Upload the PDF to the configured ImageKit account first.");
    let details;
    try { details = await getImageKitFileDetails(asset.fileId); }
    catch { throw new ModelPaperError("The uploaded PDF could not be verified in ImageKit."); }
    if (details.url !== asset.url || details.fileTypeExtension?.toLowerCase() !== "pdf" || details.size !== asset.fileSize)
      throw new ModelPaperError("The ImageKit PDF details do not match the uploaded file.");
  }
  const collection = db.collection(COLLECTION);
  const existing = await collection
    .where("sessionId", "==", data.sessionId)
    .where("classId", "==", data.classId)
    .where("subjectId", "==", data.subjectId)
    .where("paperType", "==", data.paperType)
    .limit(2)
    .get();
  if (existing.docs.some((doc) => doc.id !== id))
    throw new ModelPaperError(
      "A paper for this session, class, subject, and type already exists.",
      409,
    );
  return {
    ...data,
    sessionName: String(session.data()?.name || ""),
    className,
    streamName: data.streamId ? String(stream?.data()?.name || "") : "",
    subjectName: String(subject.data()?.name || ""),
    examTypeName: data.examTypeId ? String(examType?.data()?.name || "") : "",
  };
}

async function removeAsset(fileId?: string) {
  if (!fileId) return;
  try {
    await deleteImageKitFile(fileId);
  } catch (error) {
    console.error("CBSE model paper ImageKit cleanup failed:", fileId, error);
  }
}

export async function createModelPaper(input: unknown, createdBy: string) {
  const data = await normalizeInput(input);
  const ref = getFirebaseAdminFirestore().collection(COLLECTION).doc();
  const now = new Date().toISOString();
  await ref.create({
    ...withFileUrls(ref.id, data),
    downloadCount: 0,
    viewCount: 0,
    createdAt: now,
    updatedAt: now,
    createdBy,
  });
  return ref.id;
}

export async function bulkCreateModelPapers(
  sessionId: string,
  classId: string,
  rows: unknown[],
  createdBy: string,
) {
  if (!rows.length || rows.length > 100)
    throw new ModelPaperError("Add between 1 and 100 paper rows.");
  const db = getFirebaseAdminFirestore();
  const batch = db.batch();
  const seen = new Set<string>();
  const now = new Date().toISOString();
  for (const row of rows) {
    const data = await normalizeInput({
      ...(typeof row === "object" && row !== null ? row : {}),
      sessionId,
      classId,
      isPublished: false,
    });
    const signature = [
      data.sessionId,
      data.classId,
      data.subjectId,
      data.paperType,
    ].join("|");
    if (seen.has(signature))
      throw new ModelPaperError(
        "The bulk list contains duplicate session, class, subject, and paper type entries.",
        409,
      );
    seen.add(signature);
    const ref = db.collection(COLLECTION).doc();
    batch.create(ref, {
      ...withFileUrls(ref.id, data),
      downloadCount: 0,
      viewCount: 0,
      createdAt: now,
      updatedAt: now,
      createdBy,
    });
  }
  await batch.commit();
  return rows.length;
}

export async function updateModelPaper(id: string, input: unknown) {
  const ref = getFirebaseAdminFirestore().collection(COLLECTION).doc(id);
  const current = await ref.get();
  if (!current.exists) throw new ModelPaperError("Paper not found.", 404);
  const data = await normalizeInput(input, id);
  const normalized = withFileUrls(id, data);
  const old = current.data()!;
  await ref.set(
    { ...normalized, updatedAt: new Date().toISOString() },
    { merge: true },
  );
  const oldFiles = [
    old.questionPaper?.fileId,
    old.markingScheme?.fileId,
  ].filter(Boolean) as string[];
  const newFiles = new Set(
    [
      normalized.questionPaper.fileId,
      normalized.markingScheme?.fileId,
    ].filter(Boolean),
  );
  await Promise.all(
    oldFiles.filter((path) => !newFiles.has(path)).map(removeAsset),
  );
}

export async function deleteModelPaper(id: string) {
  const ref = getFirebaseAdminFirestore().collection(COLLECTION).doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists) throw new ModelPaperError("Paper not found.", 404);
  const data = snapshot.data()!;
  await ref.delete();
  await Promise.all([
    removeAsset(data.questionPaper?.fileId),
    removeAsset(data.markingScheme?.fileId),
  ]);
}

export async function setModelPaperPublished(id: string, isPublished: boolean) {
  const ref = getFirebaseAdminFirestore().collection(COLLECTION).doc(id);
  if (!(await ref.get()).exists)
    throw new ModelPaperError("Paper not found.", 404);
  await ref.update({ isPublished, updatedAt: new Date().toISOString() });
}

export async function listModelPapers(filters: ModelPaperFilters = {}) {
  const db = getFirebaseAdminFirestore();
  const collection = db.collection(COLLECTION);
  // Public discovery should continue working even when a deployment has not
  // yet provisioned the composite isPublished + updatedAt index. Filter the
  // public result set in memory and apply a stable cursor over the sorted IDs.
  if (filters.status === "published") {
    const snapshot = await collection.where("isPublished", "==", true).get();
    const search = filters.search?.trim().toLocaleLowerCase();
    const records: Array<Record<string, unknown> & { id: string }> = snapshot.docs
      .map((doc): Record<string, unknown> & { id: string } => ({ id: doc.id, ...doc.data() }))
      .filter((record) =>
        (!filters.sessionId || record.sessionId === filters.sessionId) &&
        (!filters.classId || record.classId === filters.classId) &&
        (!filters.subjectId || record.subjectId === filters.subjectId) &&
        (!filters.paperType || record.paperType === filters.paperType) &&
        (!filters.difficulty || record.difficulty === filters.difficulty) &&
        (!filters.hasMarkingScheme || Boolean(record.hasMarkingScheme ?? record.markingScheme)) &&
        (!search || String(record.titleSearch || record.title || "").toLocaleLowerCase().includes(search)),
      )
      .sort((a, b) =>
        String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")) ||
        a.id.localeCompare(b.id),
      );
    const pageSize = Math.min(Math.max(filters.pageSize || 20, 1), MAX_PAGE_SIZE);
    const cursorIndex = filters.cursor
      ? records.findIndex((record) => record.id === filters.cursor)
      : -1;
    const start = cursorIndex >= 0 ? cursorIndex + 1 : 0;
    const items = records.slice(start, start + pageSize);
    return {
      items,
      nextCursor: start + pageSize < records.length ? items.at(-1)?.id || null : null,
    };
  }
  let query: Query = collection;
  const where: Array<[string, FirebaseFirestore.WhereFilterOp, unknown]> = [];
  if (filters.status === "draft") where.push(["isPublished", "==", false]);
  if (filters.sessionId) where.push(["sessionId", "==", filters.sessionId]);
  if (filters.classId) where.push(["classId", "==", filters.classId]);
  if (filters.subjectId) where.push(["subjectId", "==", filters.subjectId]);
  if (filters.paperType) where.push(["paperType", "==", filters.paperType]);
  if (filters.difficulty) where.push(["difficulty", "==", filters.difficulty]);
  if (filters.hasMarkingScheme) where.push(["hasMarkingScheme", "==", true]);
  for (const [field, op, value] of where) query = query.where(field, op, value);
  const search = filters.search?.trim().toLocaleLowerCase();
  if (search) {
    query = query
      .where("titleSearch", ">=", search)
      .where("titleSearch", "<=", `${search}\uf8ff`)
      .orderBy("titleSearch", "asc");
  } else {
    query = query.orderBy("updatedAt", "desc");
  }
  const pageSize = Math.min(Math.max(filters.pageSize || 20, 1), MAX_PAGE_SIZE);
  if (filters.cursor) {
    const cursor = await collection.doc(filters.cursor).get();
    if (cursor.exists) query = query.startAfter(cursor);
  }
  const snapshot = await query.limit(pageSize + 1).get();
  const records = snapshot.docs
    .slice(0, pageSize)
    .map((doc) => ({ id: doc.id, ...doc.data() }));
  return {
    items: records,
    nextCursor:
      snapshot.docs.length > pageSize ? snapshot.docs[pageSize - 1].id : null,
  };
}

export async function getModelPaper(
  id: string,
  publishedOnly = false,
): Promise<(Record<string, unknown> & { id: string }) | null> {
  const snapshot = await getFirebaseAdminFirestore()
    .collection(COLLECTION)
    .doc(id)
    .get();
  if (
    !snapshot.exists ||
    (publishedOnly && snapshot.data()?.isPublished !== true)
  )
    return null;
  return { id: snapshot.id, ...(snapshot.data() as Record<string, unknown>) };
}

export async function incrementModelPaperCounter(
  id: string,
  counter: "viewCount" | "downloadCount",
) {
  const ref = getFirebaseAdminFirestore().collection(COLLECTION).doc(id);
  await ref.update({ [counter]: FieldValue.increment(1) });
}

export async function uploadModelPaperPdf(
  file: File,
  sessionId: string,
  classId: string,
  subjectId: string,
) {
  if ([sessionId, classId, subjectId].some((id) => !id || id.includes("/")))
    throw new ModelPaperError(
      "Choose valid session, class, and subject records.",
    );
  const db = getFirebaseAdminFirestore();
  const [session, schoolClass, subject] = await Promise.all([
    db.collection("sessions").doc(sessionId).get(),
    db.collection("classes").doc(classId).get(),
    db.collection("subjects").doc(subjectId).get(),
  ]);
  if (
    !session.exists ||
    session.data()?.isActive === false ||
    !schoolClass.exists ||
    schoolClass.data()?.isActive === false ||
    !subject.exists ||
    subject.data()?.isActive === false
  )
    throw new ModelPaperError(
      "Choose active session, class, and subject records.",
    );
  if (!file.size || file.size > 15 * 1024 * 1024)
    throw new ModelPaperError("Choose a PDF no larger than 15 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (
    file.type !== "application/pdf" ||
    bytes.subarray(0, 5).toString() !== "%PDF-"
  )
    throw new ModelPaperError("The selected file is not a valid PDF.");
  const safeName =
    file.name
      .normalize("NFKC")
      .replace(/[^\p{L}\p{N}._()-]+/gu, "_")
      .slice(0, 140) || "paper.pdf";
  let uploaded;
  try {
    uploaded = await uploadImageKitFile(bytes, safeName, `cbse-model-papers/${sessionId}/${classId}/${subjectId}`, true);
  } catch (cause) {
    throw new ModelPaperError(cause instanceof Error ? cause.message : "ImageKit upload failed.", 503);
  }
  return {
    fileId: uploaded.fileId,
    url: uploaded.url,
    fileName: safeName,
    fileSize: file.size,
    mimeType: "application/pdf" as const,
  };
}
