import {
  CBSE_RESOURCE_TYPES,
  cbseCurriculumSchema,
  cbseSyllabusSchema,
} from "../academics/schema.ts";

export const CBSE_DOCUMENT_MAX_BYTES = 20 * 1024 * 1024;

export type CbseDocumentMimeType =
  | "application/pdf"
  | "application/msword"
  | "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const documentTypes: Record<string, CbseDocumentMimeType> = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export function sanitizeHttpsUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function validateCbseDocumentSignature(
  fileName: string,
  mimeType: string,
  bytes: Uint8Array,
): string | null {
  const extension = `.${fileName.split(".").pop()?.toLowerCase() || ""}`;
  const expectedMimeType = documentTypes[extension];
  if (!expectedMimeType) return "Choose a PDF, DOC, or DOCX document.";
  if (mimeType !== expectedMimeType)
    return "The selected file MIME type does not match its extension.";
  if (bytes.length === 0 || bytes.length > CBSE_DOCUMENT_MAX_BYTES)
    return "Choose a non-empty document no larger than 20 MB.";

  const startsWith = (...signature: number[]) =>
    signature.every((value, index) => bytes[index] === value);
  const validSignature =
    extension === ".pdf"
      ? new TextDecoder().decode(bytes.subarray(0, 4)) === "%PDF"
      : extension === ".doc"
        ? startsWith(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1)
        : startsWith(0x50, 0x4b, 0x03, 0x04) ||
          startsWith(0x50, 0x4b, 0x05, 0x06) ||
          startsWith(0x50, 0x4b, 0x07, 0x08);
  return validSignature
    ? null
    : "The selected file content does not match its extension.";
}

export function validateCbseSource(
  kind: "curriculum" | "syllabus",
  input: unknown,
) {
  return kind === "curriculum"
    ? cbseCurriculumSchema.safeParse(input)
    : cbseSyllabusSchema.safeParse(input);
}

export type ClassGroupRef = {
  id: string;
  name: string;
  classIds: string[];
  isActive: boolean;
};

export function validateClassGroupMembership(
  classIds: string[],
  classes: Array<{ id: string; name: string; isActive: boolean }>,
  groups: ClassGroupRef[],
  currentGroupId?: string,
) {
  if (!classIds.length) return "Choose at least one class for this group.";
  if (new Set(classIds).size !== classIds.length)
    return "A class can appear only once in a class group.";
  const allowedNames = new Set(["class 9", "class 10", "class 11", "class 12"]);
  for (const id of classIds) {
    const classItem = classes.find((item) => item.id === id);
    if (!classItem || !classItem.isActive)
      return "Choose existing, active Classes 9 to 12 only.";
    if (!allowedNames.has(normalizeDuplicatePart(classItem.name)))
      return "Class Groups can contain Classes 9 to 12 only.";
  }
  const conflicts = groups.find(
    (group) =>
      group.id !== currentGroupId &&
      group.isActive &&
      classIds.some((id) => group.classIds.includes(id)),
  );
  if (conflicts)
    return "Each class can belong to only one active Class Group. Deactivate or edit the other group first.";
  return null;
}

export function activeGroupForClass(groups: ClassGroupRef[], classId: string) {
  return groups.find((group) => group.isActive && group.classIds.includes(classId)) || null;
}

export function resolveClassGroupForClass(
  classId: string,
  className: string,
  groups: ClassGroupRef[],
): { classGroupId: string; isSeniorSecondary: boolean } | null {
  if (!/^class\s+(9|10|11|12)$/i.test(className.trim())) return null;
  const matches = groups.filter(
    (group) => group.isActive && group.classIds.includes(classId),
  );
  if (matches.length !== 1) return null;
  return {
    classGroupId: matches[0].id,
    isSeniorSecondary: /^class\s+(11|12)$/i.test(className.trim()),
  };
}

export function isSyllabusClassAllowed(className: string) {
  const normalized = normalizeDuplicatePart(className).replace(/\s+/g, " ");
  return /^(nursery|lkg|ukg|class (?:[1-9]|1[0-2]))$/.test(normalized);
}

export function isStreamAllowedForClass(
  className: string,
  streamId: string | null,
) {
  return !streamId || /^class\s+(11|12)$/i.test(className.trim());
}

export function normalizeDuplicatePart(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLocaleLowerCase();
}

export function isCurriculumDuplicate(
  records: Array<Record<string, unknown>>,
  candidate: Record<string, unknown>,
  exceptId?: string,
) {
  return records.some(
    (record) =>
      (!exceptId || record.id !== exceptId) &&
      record.sessionId === candidate.sessionId &&
      record.classGroupId === candidate.classGroupId &&
      normalizeDuplicatePart(record.title) ===
        normalizeDuplicatePart(candidate.title),
  );
}

export function isSyllabusDuplicate(
  records: Array<Record<string, unknown>>,
  candidate: Record<string, unknown>,
  exceptId?: string,
) {
  return records.some(
    (record) =>
      (!exceptId || record.id !== exceptId) &&
      record.sessionId === candidate.sessionId &&
      record.classId === candidate.classId &&
      record.subjectId === candidate.subjectId &&
      normalizeDuplicatePart(record.title) ===
        normalizeDuplicatePart(candidate.title),
  );
}

export function makeSessionDraftCopy<T extends Record<string, unknown>>(
  record: T,
  targetSessionId: string,
  now: string,
) {
  return {
    ...record,
    sessionId: targetSessionId,
    isPublished: false,
    isActive: true,
    order: 0,
    createdAt: now,
    updatedAt: now,
  };
}

export function missingSubjectsForClass(
  subjects: Array<{ id: string; name: string; isActive: boolean }>,
  syllabi: Array<Record<string, unknown>>,
  sessionId: string,
  classId: string,
) {
  const present = new Set(
    syllabi
      .filter(
        (record) =>
          record.sessionId === sessionId && record.classId === classId,
      )
      .map((record) => String(record.subjectId)),
  );
  return subjects.filter(
    (subject) => subject.isActive && !present.has(subject.id),
  );
}

export function resolveBulkSyllabusRows(
  candidates: Array<{
    row: number;
    data?: Record<string, unknown>;
    error?: string;
  }>,
  existing: Array<Record<string, unknown>>,
) {
  const errors = candidates
    .filter((candidate) => candidate.error)
    .map((candidate) => ({ row: candidate.row, message: candidate.error! }));
  const accepted: Array<Record<string, unknown>> = [];
  const seen = [...existing];
  for (const candidate of candidates) {
    if (!candidate.data) continue;
    if (isSyllabusDuplicate(seen, candidate.data)) {
      errors.push({
        row: candidate.row,
        message:
          "Duplicate syllabus for this session, class, subject, and title.",
      });
      continue;
    }
    accepted.push(candidate.data);
    seen.push(candidate.data);
  }
  return errors.length
    ? { records: [] as Array<Record<string, unknown>>, errors }
    : { records: accepted, errors };
}

export function omitUntouchedBulkSyllabusRows(rows: unknown[]) {
  return rows.filter((row) => {
    if (!row || typeof row !== "object" || Array.isArray(row)) return true;
    const item = row as Record<string, unknown>;
    return [item.subjectId, item.title, item.externalUrl, item.file].some(
      (value) =>
        value !== undefined && value !== null && String(value).trim() !== "",
    );
  });
}

export function isPublicCbseRecord(
  record: Record<string, unknown>,
  activeSessionIds: Set<string>,
) {
  return (
    record.isPublished === true &&
    record.isActive !== false &&
    activeSessionIds.has(String(record.sessionId))
  );
}

export type CbseResourceType = (typeof CBSE_RESOURCE_TYPES)[number]["id"];
