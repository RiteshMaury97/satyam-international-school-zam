const projectId = process.env.GCLOUD_PROJECT || "demo-sis-rules";
const host = process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080";
const base = `http://${host}/v1/projects/${projectId}/databases/(default)/documents`;
const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const token = (uid, claims = {}) =>
  `${b64({ alg: "none", typ: "JWT" })}.${b64({ iss: `https://securetoken.google.com/${projectId}`, aud: projectId, auth_time: 1, user_id: uid, sub: uid, iat: 1, exp: 4_000_000_000, firebase: { sign_in_provider: "custom", identities: {} }, ...claims })}.`;
async function call(path, { uid, claims, method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (uid) headers.Authorization = `Bearer ${token(uid, claims)}`;
  else if (claims?.owner) headers.Authorization = "Bearer owner";
  return fetch(`${base}/${path}`, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}
function field(value) {
  if (value === null) return { nullValue: null };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") return { integerValue: String(value) };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(field) } };
  if (typeof value === "object")
    return {
      mapValue: {
        fields: Object.fromEntries(
          Object.entries(value).map(([key, child]) => [key, field(child)]),
        ),
      },
    };
  return { stringValue: value };
}
function document(fields) {
  return {
    fields: Object.fromEntries(
      Object.entries(fields).map(([key, value]) => [key, field(value)]),
    ),
  };
}
async function seed(path, fields) {
  const response = await call(path, {
    claims: { owner: true },
    method: "PATCH",
    body: document(fields),
  });
  if (!response.ok)
    throw new Error(
      `Could not seed ${path}: ${response.status} ${await response.text()}`,
    );
}
async function expectStatus(path, expected, options = {}) {
  const response = await call(path, options);
  if (response.status !== expected)
    throw new Error(
      `${options.uid ?? "anonymous"} ${options.method ?? "GET"} ${path}: expected ${expected}, got ${response.status}`,
    );
}

await seed("users/user-a/savedPapers/paper-a", {
  paperId: "paper-a",
  createdAt: "2026-01-01",
});
await seed("users/user-a/paperAttempts/attempt-a", {
  paperId: "paper-a",
  startedAt: "2026-01-01",
  score: 4,
});
await seed("userNotifications/user-a/items/n-a", {
  uid: "user-a",
  type: "admission.submitted",
  title: "Admission received",
  body: "Reference abc.",
  href: "/",
  referenceId: "abc",
  severity: "info",
  mandatory: false,
  dedupeKey: "hash",
  readAt: null,
  archivedAt: null,
});
await seed("users/user-a/cbseNoticeFavorites/notice-a", {
  noticeId: "notice-a",
  createdAt: "2026-01-01",
});
await seed("teachersPublic/teacher-safe", {
  name: "A Teacher",
  designation: "Teacher",
  subject: "Math",
  photo: "https://example.test/photo.jpg",
});
await seed("teachersPublic/teacher-with-email", {
  name: "B Teacher",
  designation: "Teacher",
  subject: "Math",
  photo: "https://example.test/photo.jpg",
  email: "private@example.test",
});
await seed("staffPublic/staff-safe", {
  name: "A Staff Member",
  designation: "Office",
  subject: "Administration",
  photo: "https://example.test/photo.jpg",
});
await seed("subjects/math", {
  name: "Mathematics",
  code: "MATH",
  isActive: true,
  order: 1,
});
await seed("subjects/with-internal", {
  name: "Science",
  code: "SCI",
  isActive: true,
  order: 1,
  internalNotes: "secret",
});
await seed("classes/class-safe", {
  name: "Class 10",
  section: "A",
  order: 10,
  isActive: true,
});
await seed("classes/class-with-private-field", {
  name: "Class 9",
  section: "B",
  order: 9,
  isActive: true,
  internalNotes: "secret",
});
const publicSamples = [
  ["news", "news-safe", { title: "Notice", status: "published" }],
  [
    "news",
    "news-private",
    { title: "Notice", status: "published", phone: "secret" },
  ],
  ["gallery", "gallery-safe", { title: "Album", status: "published" }],
  [
    "gallery",
    "gallery-private",
    { title: "Album", status: "published", ownerEmail: "secret" },
  ],
  ["galleryAlbums", "album-safe", { title: "Album", status: "published" }],
  [
    "galleryAlbums",
    "album-private",
    { title: "Album", status: "published", internalNotes: "secret" },
  ],
  ["galleryPhotos", "photo-safe", { title: "Photo", status: "published" }],
  [
    "galleryPhotos",
    "photo-private",
    { title: "Photo", status: "published", privateUrl: "secret" },
  ],
  ["socialPosts", "social-safe", { title: "Post", status: "published" }],
  [
    "socialPosts",
    "social-private",
    { title: "Post", status: "published", creatorEmail: "secret" },
  ],
  ["documents", "document-safe", { title: "PDF", status: "published" }],
  [
    "documents",
    "document-private",
    { title: "PDF", status: "published", internalPath: "secret" },
  ],
  ["timetables", "timetable-safe", { classId: "c10", day: "Mon", periods: [] }],
  [
    "timetables",
    "timetable-private",
    { classId: "c10", day: "Mon", periods: [], teacherPhone: "secret" },
  ],
  [
    "examTimetables",
    "exam-safe",
    {
      examType: "annual",
      classId: "c10",
      academicYear: "2026-27",
      entries: [],
    },
  ],
  [
    "examTimetables",
    "exam-private",
    {
      examType: "annual",
      classId: "c10",
      academicYear: "2026-27",
      entries: [],
      internalNotes: "secret",
    },
  ],
  ["cbseModelPapers", "paper-safe", { title: "Paper", isPublished: true }],
  [
    "cbseModelPapers",
    "paper-private",
    { title: "Paper", isPublished: true, ownerUid: "secret" },
  ],
  [
    "cbse_notices",
    "notice-safe",
    {
      title: "Notice",
      status: "published",
      isPublished: true,
      classes: ["Class 10"],
      favoriteCount: 1,
    },
  ],
  [
    "cbse_notices",
    "notice-private",
    {
      title: "Notice",
      status: "published",
      isPublished: true,
      classes: ["Class 10"],
      favoriteCount: 1,
      internalNotes: "secret",
    },
  ],
];
for (const [collection, id, fields] of publicSamples)
  await seed(`${collection}/${id}`, fields);
for (const collection of [
  "admissionEnquiries",
  "generalEnquiries",
  "parentComplaints",
  "studentComplaints",
  "privacyRequests",
  "careerApplications",
  "careerInterviews",
  "careerEvaluations",
  "bookings",
  "bookingAuthorities",
  "bookingSettings",
  "bookingSlotLocks",
  "bookingEmailLogs",
  "bookingRateLimits",
])
  await seed(`${collection}/private-row`, {
    ownerUid: "user-a",
    createdBy: "user-a",
  });
for (const collection of [
  "careerJobs",
  "careerAdminNotes",
  "bookings",
  "bookingAuthorities",
  "bookingSettings",
  "bookingSlotLocks",
  "bookingEmailLogs",
  "bookingRateLimits",
  "adminAuditLogs",
  "activityLogs",
  "roles",
])
  await seed(`${collection}/private-row`, { ownerUid: "user-a" });

for (const subcollection of [
  "savedPapers/paper-a",
  "paperAttempts/attempt-a",
  "cbseNoticeFavorites/notice-a",
]) {
  await expectStatus(`users/user-a/${subcollection}`, 200, { uid: "user-a" });
  await expectStatus(`users/user-a/${subcollection}`, 403, { uid: "user-b" });
}
await expectStatus("users/user-a/savedPapers/paper-a", 403, {
  uid: "user-b",
  method: "PATCH",
  body: document({ paperId: "paper-a", createdAt: "2026-01-01" }),
});
await expectStatus("users/user-a/savedPapers/paper-b", 403, {
  uid: "user-b",
  method: "PATCH",
  body: document({ paperId: "paper-b" }),
});
await expectStatus("userNotifications/user-a/items/n-a", 200, {
  uid: "user-a",
});
await expectStatus("userNotifications/user-a/items/n-a", 403, {
  uid: "user-b",
});
await expectStatus("userNotifications/user-a/items/n-a", 200, {
  uid: "user-a",
  claims: { admin: true },
});
for (const collection of [
  "admissionEnquiries",
  "generalEnquiries",
  "parentComplaints",
  "studentComplaints",
  "privacyRequests",
  "careerApplications",
  "careerInterviews",
  "careerEvaluations",
  "careerJobs",
  "careerAdminNotes",
  "bookings",
  "bookingAuthorities",
  "bookingSettings",
  "bookingSlotLocks",
  "bookingEmailLogs",
  "bookingRateLimits",
  "adminAuditLogs",
  "activityLogs",
  "roles",
  "teachers",
  "staff",
  "settings",
]) {
  await expectStatus(`${collection}/private-row`, 403, { uid: "user-a" });
  await expectStatus(`${collection}/private-row`, 403, {
    uid: "admin-a",
    claims: { admin: true },
  });
  await expectStatus(`${collection}/private-row`, 403, {
    uid: "super-a",
    claims: { superadmin: true },
  });
  await expectStatus(`${collection}/private-row`, 403, {
    uid: "user-a",
    method: "PATCH",
    body: document({ ownerUid: "user-a", createdBy: "user-a" }),
  });
}
await expectStatus("teachersPublic/teacher-safe", 200);
await expectStatus("teachersPublic/teacher-with-email", 403);
await expectStatus("staffPublic/staff-safe", 200);
await expectStatus("subjects/math", 200);
await expectStatus("subjects/with-internal", 403);
await expectStatus("classes/class-safe", 200);
await expectStatus("classes/class-with-private-field", 403);
for (const [collection, id] of publicSamples) {
  const isPrivate = id.includes("private");
  await expectStatus(`${collection}/${id}`, isPrivate ? 403 : 200);
  await expectStatus(`${collection}/${id}`, 403, {
    uid: "user-a",
    method: "PATCH",
    body: document({ title: "Changed", status: "published" }),
  });
}
console.log(
  "Firestore rules emulator checks passed: class A isolation, B/D denial, public-safe projections, and no client role-claim bypass.",
);
