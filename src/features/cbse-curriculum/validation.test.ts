import assert from "node:assert/strict";
import test from "node:test";
import {
  cbseCurriculumSchema,
  cbseSyllabusSchema,
  masterClassGroupSchema,
} from "../academics/schema.ts";
import {
  activeGroupForClass,
  isCurriculumDuplicate,
  isPublicCbseRecord,
  isStreamAllowedForClass,
  isSyllabusDuplicate,
  makeSessionDraftCopy,
  omitUntouchedBulkSyllabusRows,
  resolveBulkSyllabusRows,
  resolveClassGroupForClass,
  sanitizeHttpsUrl,
  validateClassGroupMembership,
  validateCbseDocumentSignature,
} from "./validation.ts";

const linkSource = {
  source: "link" as const,
  file: null,
  externalUrl: "https://example.edu/curriculum.pdf",
};
const curriculum = {
  title: "Secondary curriculum",
  description: "",
  sessionId: "2026-2027",
  classGroupId: "secondary",
  streamId: null,
  resourceType: "curriculum" as const,
  isPublished: false,
  isActive: true,
  order: 0,
  ...linkSource,
};
const syllabus = {
  title: "Mathematics syllabus",
  description: "",
  sessionId: "2026-2027",
  classId: "class-9",
  subjectId: "mathematics",
  streamId: null,
  resourceType: "syllabus" as const,
  isPublished: false,
  isActive: true,
  order: 0,
  ...linkSource,
};
const validFile = {
  url: "https://ik.imagekit.io/example/sis-school/cbse-curriculum/abc.pdf",
  fileId: "imagekit-file-id",
  filePath: "/sis-school/cbse-curriculum/abc.pdf",
  fileName: "abc.pdf",
  size: 100,
  mimeType: "application/pdf" as const,
};

test("file XOR link is required for curriculum and syllabus", () => {
  assert.equal(
    cbseCurriculumSchema.safeParse({ ...curriculum, isPublished: undefined }).data
      ?.isPublished,
    false,
  );
  assert.equal(cbseCurriculumSchema.safeParse(curriculum).success, true);
  assert.equal(cbseSyllabusSchema.safeParse(syllabus).success, true);
  assert.equal(
    cbseCurriculumSchema.safeParse({ ...curriculum, source: "file" }).success,
    false,
  );
  assert.equal(
    cbseSyllabusSchema.safeParse({ ...syllabus, ...linkSource, file: validFile }).success,
    false,
  );
  assert.equal(
    cbseCurriculumSchema.safeParse({
      ...curriculum,
      source: "file",
      file: validFile,
      externalUrl: "",
    }).success,
    true,
  );
});

test("URL validation allows clean HTTPS only", () => {
  assert.equal(sanitizeHttpsUrl("https://example.edu/path"), "https://example.edu/path");
  for (const value of [
    "",
    "http://example.edu",
    "javascript:alert(1)",
    "data:text/plain,hello",
    "https://user:pass@example.edu",
  ])
    assert.equal(sanitizeHttpsUrl(value), null, value);
});

test("file signature validation accepts PDF and DOCX and rejects mismatches", () => {
  assert.equal(
    validateCbseDocumentSignature("good.pdf", "application/pdf", new TextEncoder().encode("%PDF-1.7")),
    null,
  );
  assert.notEqual(
    validateCbseDocumentSignature("fake.pdf", "application/pdf", new TextEncoder().encode("MZ executable")),
    null,
  );
  assert.equal(
    validateCbseDocumentSignature(
      "good.docx",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      Uint8Array.from([0x50, 0x4b, 0x03, 0x04, 0x00]),
    ),
    null,
  );
  assert.equal(
    validateCbseDocumentSignature(
      "good.doc",
      "application/msword",
      Uint8Array.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
    ),
    null,
  );
  assert.notEqual(
    validateCbseDocumentSignature("wrong.pdf", "application/msword", Uint8Array.from([0x50, 0x4b])),
    null,
  );
  assert.notEqual(
    validateCbseDocumentSignature("large.pdf", "application/pdf", new Uint8Array(20 * 1024 * 1024 + 1)),
    null,
  );
});

test("class-to-group rule rejects Classes 1-8 and resolves Classes 9-12 by ID", () => {
  const groups = [
    { id: "secondary", name: "Secondary", classIds: ["class-9", "class-10"], isActive: true },
    { id: "senior", name: "Senior Secondary", classIds: ["class-11", "class-12"], isActive: true },
  ];
  assert.equal(resolveClassGroupForClass("class-8", "Class 8", groups), null);
  assert.equal(resolveClassGroupForClass("class-9", "Class 9", groups)?.classGroupId, "secondary");
  assert.equal(resolveClassGroupForClass("class-10", "Class 10", groups)?.classGroupId, "secondary");
  assert.equal(resolveClassGroupForClass("class-11", "Class 11", groups)?.classGroupId, "senior");
  assert.equal(resolveClassGroupForClass("class-12", "Class 12", groups)?.classGroupId, "senior");
});

test("streams are allowed only for Class 11 and 12", () => {
  assert.equal(isStreamAllowedForClass("Class 10", "science"), false);
  assert.equal(isStreamAllowedForClass("Class 11", "science"), true);
  assert.equal(isStreamAllowedForClass("Class 12", "commerce"), true);
  assert.equal(isStreamAllowedForClass("Class 10", null), true);
});

test("class groups require active Classes 9-12 and no class can overlap an active group", () => {
  const classes = [
    { id: "class-8", name: "Class 8", isActive: true },
    { id: "class-9", name: "Class 9", isActive: true },
    { id: "class-10", name: "Class 10", isActive: true },
  ];
  const groups = [
    { id: "secondary", name: "Secondary", classIds: ["class-9", "class-10"], isActive: true },
  ];
  assert.match(validateClassGroupMembership([], classes, groups) || "", /at least one class/i);
  assert.match(validateClassGroupMembership(["class-8"], classes, groups) || "", /9 to 12/i);
  assert.match(validateClassGroupMembership(["class-9"], classes, groups) || "", /only one active/i);
  assert.equal(validateClassGroupMembership(["class-9"], classes, groups, "secondary"), null);
  assert.equal(activeGroupForClass(groups, "class-9")?.id, "secondary");
  assert.equal(
    masterClassGroupSchema.safeParse({ name: "Empty", classIds: [] }).success,
    false,
  );
});

test("duplicate detection is normalized, trimmed, and session scoped", () => {
  assert.equal(
    isCurriculumDuplicate([{ ...curriculum, title: " Secondary Curriculum " }], curriculum),
    true,
  );
  assert.equal(
    isSyllabusDuplicate([{ ...syllabus, title: " MATHEMATICS SYLLABUS " }], syllabus),
    true,
  );
  assert.equal(
    isSyllabusDuplicate([{ ...syllabus, sessionId: "2027-2028" }], syllabus),
    false,
  );
});

test("copy-to-session makes an unpublished draft and retains the shared file reference", () => {
  const copy = makeSessionDraftCopy({ ...curriculum, file: validFile }, "2027-2028", "now");
  assert.equal(copy.sessionId, "2027-2028");
  assert.equal(copy.isPublished, false);
  assert.equal(copy.file, validFile);
});

test("public record filter excludes drafts, inactive records and inactive sessions", () => {
  const activeSessions = new Set(["2026-2027"]);
  assert.equal(isPublicCbseRecord({ ...curriculum }, activeSessions), false);
  assert.equal(
    isPublicCbseRecord({ ...curriculum, isPublished: true }, activeSessions),
    true,
  );
  assert.equal(
    isPublicCbseRecord({ ...curriculum, isPublished: true, isActive: false }, activeSessions),
    false,
  );
  assert.equal(
    isPublicCbseRecord({ ...curriculum, isPublished: true, sessionId: "old" }, activeSessions),
    false,
  );
});

test("bulk syllabus validation reports row errors and commits no partial rows", () => {
  const result = resolveBulkSyllabusRows(
    [
      { row: 1, data: syllabus },
      { row: 2, error: "Invalid link." },
    ],
    [],
  );
  assert.equal(result.records.length, 0);
  assert.equal(result.errors[0]?.row, 2);
});

test("bulk syllabus validation omits untouched rows and creates no record for blank input", () => {
  assert.deepEqual(omitUntouchedBulkSyllabusRows([{}, { subjectId: "", title: " " }]), []);
  const rows = omitUntouchedBulkSyllabusRows([{}, { subjectId: "subject-1", title: "Math" }]);
  assert.equal(rows.length, 1);
  assert.deepEqual(resolveBulkSyllabusRows([], []), { records: [], errors: [] });
});
