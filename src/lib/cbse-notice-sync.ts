import "server-only";

import { randomUUID } from "node:crypto";
import { sha256Hex } from "@/lib/server/request";
import { load } from "cheerio";
import {
  FieldPath,
  FieldValue,
  Timestamp,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import { CBSE_NOTICE_CLASS_SCOPE } from "@/lib/cbse-notice-types";
import {
  CBSE_NOTICE_RETENTION_MS,
  cbseNoticeExpiresAt,
} from "@/lib/cbse-notice-retention";

const COLLECTION = "cbse_notices";
const CONTROL = "cbse_sync_control/state";
const INCLUDED_CLASSES = new Set<string>(CBSE_NOTICE_CLASS_SCOPE);
const MAX_HTML_BYTES = 8 * 1024 * 1024;
const MAX_NOTICES_PER_SOURCE = 600;
const CBSE_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const SOURCE_PAGES = [
  { name: "CBSE Latest", url: "https://cbse.gov.in/cbsenew/cbse.html" },
  {
    name: "CBSE Examination Circulars",
    url: "https://cbse.gov.in/cbsenew/Examination_Circular.html",
  },
] as const;

const allowedHosts = ["cbse.gov.in"];

type NoticeAttachment = {
  name: string;
  language: string | null;
  fileType: string;
  originalUrl: string;
  fileSize: string | null;
};

type ImportedNotice = {
  noticeId: string;
  title: string;
  description: string;
  noticeNumber: string | null;
  categories: string[];
  tags: string[];
  targetAudience: string[];
  classes: string[];
  subjects: string[];
  academicSession: string | null;
  publicationDate: string | null;
  effectiveDate: string | null;
  sourceName: "CBSE";
  sourcePageUrl: string;
  originalNoticeUrl: string | null;
  attachments: NoticeAttachment[];
  languages: string[];
  status: "published";
  isAutomatic: true;
  isFeatured: false;
  isPinned: false;
  isPublished: true;
  metadata: Record<string, unknown>;
  sourceHash: string;
};

export type SyncResult = {
  runId: string;
  status:
    | "succeeded"
    | "partial"
    | "failed"
    | "already-running"
    | "already-ran-today";
  imported: number;
  updated: number;
  unchanged: number;
  retentionDeleted: number;
  protectedByFeatured: number;
  failedSources: Array<{ name: string; url: string; error: string }>;
  startedAt: string | null;
  completedAt: string | null;
};

function indiaDateKey(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = Object.fromEntries(
    parts.map((part) => [part.type, part.value]),
  );
  return `${value.year}-${value.month}-${value.day}`;
}

function isInScope(notice: Pick<ImportedNotice, "classes">): boolean {
  // General CBSE notices have no explicit class tags but can still apply to
  // the whole school. Exclude only notices explicitly limited to other classes.
  return (
    notice.classes.length === 0 ||
    notice.classes.some((schoolClass) => INCLUDED_CLASSES.has(schoolClass))
  );
}

function text(value: string): string {
  return value
    .replace(/\u00a0/g, " ")
    .replace(/[\t\r\n ]+/g, " ")
    .trim();
}

function sha256(value: string): string {
  return sha256Hex(value);
}

function officialUrl(rawUrl: string, base: string): string | null {
  try {
    const parsed = new URL(rawUrl, base);
    if (parsed.protocol !== "https:") return null;
    const host = parsed.hostname.toLowerCase();
    if (
      !allowedHosts.some(
        (domain) => host === domain || host.endsWith(`.${domain}`),
      )
    )
      return null;
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return null;
  }
}

async function readHtml(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_HTML_BYTES) {
        await reader.cancel();
        throw new Error("The CBSE page exceeded the import size limit.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8").decode(bytes);
}

function parseDate(value: string): string | null {
  const dateMatch = value.match(/\b(\d{1,2})[./-](\d{1,2})[./-](\d{4})\b/);
  if (dateMatch) {
    const [, day, month, year] = dateMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }
  const isoMatch = value.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  if (isoMatch) return isoMatch[0];
  return null;
}

function parseEffectiveDate(value: string): string | null {
  const match = value.match(
    /(?:effective|w\.?\s*e\.?\s*f\.?|valid from|applicable from|comes into force from)[^\d]{0,28}(\d{1,2}[./-]\d{1,2}[./-]\d{4}|20\d{2}-\d{2}-\d{2})/i,
  );
  return match ? parseDate(match[1]) : null;
}

function findNoticeNumber(value: string): string | null {
  const match =
    value.match(
      /\b(?:Acad|Skill|Exam|Circular|Notification|Notice|CBSE)[\s.#:-]*\d{1,4}[A-Z]?(?:[/-]\d{2,4})+\b/i,
    ) ??
    value.match(
      /\b(?:Circular|Notification|Notice)\s*(?:No\.?\s*)?[:#-]?\s*[A-Z0-9][A-Z0-9./-]{2,40}\b/i,
    ) ??
    value.match(/\b[A-Z]{2,8}-\d{1,4}\/20\d{2}\b/);
  return match ? text(match[0]) : null;
}

const categoryRules: Array<[string, RegExp]> = [
  ["LOC (List of Candidates)", /\bLOC\b|list of candidates/i],
  ["Date Sheet", /date\s*sheet|datesheet|time table/i],
  ["Admit Card", /admit\s*card/i],
  [
    "Practical Examination",
    /practical examination|practical assessment|project assessment/i,
  ],
  ["Result", /\bresults?\b|result declaration/i],
  ["Registration", /registration|registering|enrol(?:ment|lment)/i],
  ["Affiliation", /affiliation|SARAS|affiliated schools/i],
  ["Curriculum", /curriculum|scheme of studies|syllabus/i],
  [
    "Competency-Based Education",
    /competency.?based|CBE|competency based assessment/i,
  ],
  [
    "Assessment",
    /assessment|evaluation|question paper|sample paper|marks bifurcation/i,
  ],
  [
    "Training and Workshops",
    /training|workshop|webinar|capacity building|conference/i,
  ],
  [
    "Teacher Recruitment / Training",
    /teacher recruitment|recruitment of teachers|teacher training/i,
  ],
  ["Sports", /sports|games|athletic|olympiad/i],
  ["Scholarship", /scholarship|fellowship/i],
  [
    "School Administration",
    /principal|school administration|school staff|school(s)? are directed/i,
  ],
  ["Examination", /examination|board exam|exam form|exam centre|exams/i],
  ["Academic", /academic|students|learning|education|subject/i],
  ["General Instructions", /guidelines|instructions|procedure|compliance/i],
  ["Important Announcement", /announcement|public notice|press release/i],
];

const tagRules: Array<[string, RegExp]> = [
  ["Class 8", /\bclass(?:es)?\s*(?:viii|8)(?:\b|\s|\/)/i],
  ["Class 10", /\bclass(?:es)?\s*(?:x|10)(?:\b|\s|\/)/i],
  ["Class 12", /\bclass(?:es)?\s*(?:xii|12)(?:\b|\s|\/)/i],
  ["Class 9", /\bclass(?:es)?\s*(?:ix|9)(?:\b|\s|\/)/i],
  ["Class 11", /\bclass(?:es)?\s*(?:xi|11)(?:\b|\s|\/)/i],
  ["Teachers", /\bteachers?\b|educators?/i],
  ["Principals", /\bprincipals?\b|school leaders/i],
  ["Students", /\bstudents?\b|learners?/i],
  ["Schools", /\bschools?\b/i],
  ["Affiliation", /\baffiliation\b|\bSARAS\b/i],
  ["Practical", /\bpractical\b/i],
  ["Mathematics", /\bmath(?:s|ematics)?\b/i],
  ["Science", /\bscience\b/i],
  ["English", /\benglish\b/i],
  ["Hindi", /\bhindi\b/i],
  ["NEP", /\bNEP\b|National Education Policy/i],
  ["Skill Education", /skill education|skill subject/i],
];

function classify(
  value: string,
  rules: Array<[string, RegExp]>,
  fallback: string,
): string[] {
  const found = rules
    .filter(([, pattern]) => pattern.test(value))
    .map(([label]) => label);
  return found.length ? [...new Set(found)] : [fallback];
}

function extractClasses(value: string): string[] {
  const found = new Set<string>();
  for (const match of value.matchAll(
    /\bclass(?:es)?\s*(xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i|\d{1,2})\b/gi,
  )) {
    const token = match[1].toUpperCase();
    const romanMap: Record<string, string> = {
      I: "1",
      II: "2",
      III: "3",
      IV: "4",
      V: "5",
      VI: "6",
      VII: "7",
      VIII: "8",
      IX: "9",
      X: "10",
      XI: "11",
      XII: "12",
    };
    found.add(`Class ${romanMap[token] ?? token}`);
  }
  return [...found];
}

function extractSession(value: string): string | null {
  return (
    value.match(/\b20\d{2}\s*[-–]\s*\d{2,4}\b/)?.[0].replace(/\s/g, "") ?? null
  );
}

function extractSubjects(value: string): string[] {
  const subjects = [
    "Mathematics",
    "Science",
    "English",
    "Hindi",
    "Social Science",
    "Physics",
    "Chemistry",
    "Biology",
    "Computer Science",
  ];
  return subjects.filter((subject) =>
    new RegExp(`\\b${subject.replace(/ /g, "\\s+")}\\b`, "i").test(value),
  );
}

function audience(value: string): string[] {
  const rules: Array<[string, RegExp]> = [
    ["Students", /\bstudents?\b|learners?/i],
    ["Schools", /\bschools?\b/i],
    ["Principals", /\bprincipals?\b|school leaders/i],
    ["Teachers", /\bteachers?\b|educators?/i],
    ["Parents", /\bparents?\b|guardians?/i],
  ];
  return rules
    .filter(([, pattern]) => pattern.test(value))
    .map(([label]) => label);
}

function isPdf(url: string, label: string): boolean {
  return (
    /\.pdf(?:$|[?#])/i.test(url) ||
    (/\b(?:english|hindi)\b/i.test(label) && /\/web_material\//i.test(url))
  );
}

function parseSource(html: string, sourceUrl: string): ImportedNotice[] {
  const $ = load(html);
  const parsed: ImportedNotice[] = [];
  const seen = new Set<string>();
  const candidates = $("tr, li, article").toArray();
  candidates.push(
    ...$("a[href]")
      .toArray()
      .filter((anchor) => !$(anchor).closest("tr, li, article").length),
  );

  for (const element of candidates) {
    const row = $(element);
    const rowText = text(row.text());
    const anchors = row.find("a[href]").toArray();
    if (!anchors.length && element.tagName === "a") anchors.push(element);
    if (!anchors.length || !rowText) continue;

    const linkItems = anchors.flatMap((anchor) => {
      const label = text($(anchor).text());
      const href = officialUrl(String($(anchor).attr("href") ?? ""), sourceUrl);
      return href ? [{ label, href }] : [];
    });
    if (!linkItems.length) continue;
    const titleLink = [...linkItems]
      .filter(
        ({ label }) =>
          label.length > 8 &&
          !/^(english|hindi|click here|apply now|apply|download|new|view|more)$/i.test(
            label,
          ),
      )
      .sort((a, b) => b.label.length - a.label.length)[0];
    if (!titleLink) continue;
    const title = titleLink.label.slice(0, 800);
    if (/^(home|latest|archive|circulars?|notifications?)$/i.test(title))
      continue;

    const attachmentsByUrl = new Map<string, NoticeAttachment>();
    for (const item of linkItems) {
      if (!isPdf(item.href, item.label)) continue;
      const language = /hindi/i.test(item.label)
        ? "Hindi"
        : /english/i.test(item.label)
          ? "English"
          : null;
      const filename = decodeURIComponent(
        new URL(item.href).pathname.split("/").pop() || "CBSE document",
      );
      attachmentsByUrl.set(item.href, {
        name: language
          ? `${title} (${language})`
          : (item.label || filename).slice(0, 300),
        language,
        fileType: "PDF",
        originalUrl: item.href,
        fileSize:
          rowText.match(/\b\d+(?:\.\d+)?\s*(?:KB|MB|GB)\b/i)?.[0] ?? null,
      });
    }
    const attachments = [...attachmentsByUrl.values()];
    const date = parseDate(rowText);
    const number = findNoticeNumber(rowText);
    if (!date && !number && attachments.length === 0) continue;
    const originalNoticeUrl = attachments[0]?.originalUrl ?? titleLink.href;
    const uniqueKey =
      originalNoticeUrl ||
      `${sourceUrl}|${number ?? ""}|${title}|${date ?? ""}`;
    const id = sha256(uniqueKey);
    if (seen.has(id)) continue;
    seen.add(id);

    const trailingText = text(
      rowText
        .replace(title, " ")
        .replace(/\b(?:english|hindi|click here|download|new)\b/gi, " ")
        .replace(/\b\d{1,2}[./-]\d{1,2}[./-]\d{4}\b/g, " ")
        .replace(
          /\b(?:Acad|Skill|Exam|Circular|Notification|Notice)[\s.#:-]*\d{1,4}[A-Z]?(?:[/-]\d{2,4})+\b/gi,
          " ",
        ),
    );
    const description =
      trailingText.length >= 30 ? trailingText.slice(0, 12000) : "";
    const combined = `${title} ${description}`;
    const categories = classify(
      combined,
      categoryRules,
      /announcement/i.test(title) ? "Important Announcement" : "Circular",
    );
    const tags = [
      ...new Set(["CBSE", ...classify(combined, tagRules, "CBSE")]),
    ];
    const targetAudience = audience(combined);
    const classes = extractClasses(combined);
    const subjects = extractSubjects(combined);
    const academicSession = extractSession(combined);
    const effectiveDate = parseEffectiveDate(combined);
    const languages = [
      ...new Set(
        attachments.flatMap((item) => (item.language ? [item.language] : [])),
      ),
    ];
    const sourceHash = sha256(
      JSON.stringify({
        title,
        description,
        noticeNumber: number,
        publicationDate: date,
        effectiveDate,
        categories,
        tags,
        targetAudience,
        classes,
        subjects,
        academicSession,
        attachments,
        languages,
        originalNoticeUrl,
        sourcePageUrl: sourceUrl,
      }),
    );

    parsed.push({
      noticeId: id,
      title,
      description,
      noticeNumber: number,
      categories,
      tags,
      targetAudience,
      classes,
      subjects,
      academicSession,
      publicationDate: date,
      effectiveDate,
      sourceName: "CBSE",
      sourcePageUrl: sourceUrl,
      originalNoticeUrl,
      attachments,
      languages,
      status: "published",
      isAutomatic: true,
      isFeatured: false,
      isPinned: false,
      isPublished: true,
      metadata: {
        sourceRowText: rowText.slice(0, 6000),
        listingUrl: sourceUrl,
        sources: [sourceUrl],
        lastImportedAt: new Date().toISOString(),
      },
      sourceHash,
    });
    if (parsed.length >= MAX_NOTICES_PER_SOURCE) break;
  }
  return parsed;
}

async function fetchOfficialHtml(
  sourceUrl: string,
): Promise<{ html: string; finalUrl: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(sourceUrl, {
      signal: controller.signal,
      headers: {
        "User-Agent": CBSE_USER_AGENT,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-IN,en;q=0.9",
        Referer: "https://cbse.gov.in/",
      },
      cache: "no-store",
      redirect: "manual",
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      const target = location ? officialUrl(location, sourceUrl) : null;
      if (!target)
        throw new Error(
          `CBSE source redirected outside the allowed domains (${response.status}).`,
        );
      const redirectResponse = await fetch(target, {
        signal: controller.signal,
        headers: {
          "User-Agent": CBSE_USER_AGENT,
          Accept: "text/html,application/xhtml+xml",
          "Accept-Language": "en-IN,en;q=0.9",
          Referer: "https://cbse.gov.in/",
        },
        cache: "no-store",
        redirect: "manual",
      });
      if (
        !redirectResponse.ok ||
        (redirectResponse.status >= 300 && redirectResponse.status < 400)
      )
        throw new Error(
          `CBSE returned HTTP ${redirectResponse.status} after redirect.`,
        );
      return { html: await readHtml(redirectResponse), finalUrl: target };
    }
    if (!response.ok) throw new Error(`CBSE returned HTTP ${response.status}.`);
    const finalUrl = officialUrl(response.url, sourceUrl);
    if (!finalUrl)
      throw new Error(
        "The final source URL was outside the allowed CBSE domains.",
      );
    return { html: await readHtml(response), finalUrl };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError")
      throw new Error("The CBSE source request timed out.");
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

type SourceFetchResult = {
  notices: ImportedNotice[];
  failures: SyncResult["failedSources"];
};

async function fetchSource(
  source: (typeof SOURCE_PAGES)[number],
): Promise<SourceFetchResult> {
  const { html, finalUrl } = await fetchOfficialHtml(source.url);
  if (!("archive" in source)) {
    const notices = parseSource(html, finalUrl);
    if (notices.length === 0)
      throw new Error(
        "The page loaded but no notices were recognized. The CBSE layout may have changed.",
      );
    return { notices, failures: [] };
  }

  const $ = load(html);
  const archivePages = new Map<string, string>();
  $("a[href]").each((_, element) => {
    const label = text($(element).text());
    const year = label.match(/\b20\d{2}\b/)?.[0];
    if (!year || !/academic circular/i.test(label)) return;
    const target = officialUrl(String($(element).attr("href") ?? ""), finalUrl);
    if (target && target !== finalUrl) archivePages.set(target, year);
  });
  if (archivePages.size === 0)
    throw new Error(
      "No year archive links were recognized on the CBSE academic archive page.",
    );

  const notices: ImportedNotice[] = [];
  const failures: SyncResult["failedSources"] = [];
  const pages = [...archivePages.entries()];
  for (let index = 0; index < pages.length; index += 5) {
    const batch = await Promise.allSettled(
      pages.slice(index, index + 5).map(async ([url, year]) => ({
        url,
        year,
        page: await fetchOfficialHtml(url),
      })),
    );
    batch.forEach((result, offset) => {
      const [url, year] = pages[index + offset];
      if (result.status === "rejected") {
        failures.push({
          name: `CBSE Academic Circulars ${year}`,
          url,
          error:
            result.reason instanceof Error
              ? result.reason.message
              : "Archive page could not be fetched.",
        });
        return;
      }
      const entries = parseSource(
        result.value.page.html,
        result.value.page.finalUrl,
      );
      notices.push(...entries);
      if (entries.length === 0)
        failures.push({
          name: `CBSE Academic Circulars ${year}`,
          url,
          error: "No notices were recognized on this archive page.",
        });
    });
  }
  if (notices.length === 0)
    throw new Error(
      "No notices could be read from the linked CBSE academic archives.",
    );
  return { notices, failures };
}

function importedFields(notice: ImportedNotice) {
  const { sourceHash, ...fields } = notice;
  return { ...fields, contentHash: sourceHash };
}

function editableSnapshot(data: DocumentData): Record<string, unknown> {
  return {
    title: data.title ?? "",
    description: data.description ?? "",
    noticeNumber: data.noticeNumber ?? null,
    categories: data.categories ?? [],
    tags: data.tags ?? [],
    targetAudience: data.targetAudience ?? [],
    classes: data.classes ?? [],
    subjects: data.subjects ?? [],
    academicSession: data.academicSession ?? null,
    publicationDate: data.publicationDate ?? null,
    effectiveDate: data.effectiveDate ?? null,
    attachments: data.attachments ?? [],
    languages: data.languages ?? [],
  };
}

async function saveNotice(
  notice: ImportedNotice,
): Promise<"imported" | "updated" | "unchanged"> {
  const db = getFirebaseAdminFirestore();
  const ref = db.collection(COLLECTION).doc(notice.noticeId);
  const tombstoneRef = db
    .collection("cbse_notice_tombstones")
    .doc(notice.noticeId);
  const incoming = importedFields(notice);
  return db.runTransaction(async (transaction) => {
    const [snapshot, tombstone] = await Promise.all([
      transaction.get(ref),
      transaction.get(tombstoneRef),
    ]);
    if (tombstone.exists) return "unchanged";
    const now = FieldValue.serverTimestamp();
    if (!snapshot.exists) {
      transaction.create(ref, {
        ...incoming,
        sourceSnapshot: editableSnapshot(incoming),
        manualFields: [],
        createdAt: now,
        importedAt: now,
        expiresAt: Timestamp.fromMillis(Date.now() + CBSE_NOTICE_RETENTION_MS),
        favoriteCount: 0,
        updatedAt: now,
        lastCheckedAt: now,
        revisionHistory: [
          {
            at: Timestamp.now(),
            action: "imported",
            sourceHash: notice.sourceHash,
          },
        ],
      });
      return "imported";
    }

    const current = snapshot.data() ?? {};
    if (current.contentHash === notice.sourceHash) {
      transaction.update(ref, {
        lastCheckedAt: now,
        "metadata.lastImportedAt": new Date().toISOString(),
        ...(current.expiresAt
          ? {}
          : {
              expiresAt: Timestamp.fromMillis(
                (current.importedAt?.toMillis?.() ?? Date.now()) +
                  CBSE_NOTICE_RETENTION_MS,
              ),
            }),
      });
      return "unchanged";
    }

    const manualFields = Array.isArray(current.manualFields)
      ? current.manualFields.filter(
          (field): field is string => typeof field === "string",
        )
      : [];
    const priorImported =
      current.sourceSnapshot && typeof current.sourceSnapshot === "object"
        ? (current.sourceSnapshot as Record<string, unknown>)
        : {};
    const latestImported = editableSnapshot(incoming);
    const update: Record<string, unknown> = {
      sourcePageUrl: notice.sourcePageUrl,
      originalNoticeUrl: notice.originalNoticeUrl,
      sourceName: "CBSE",
      isAutomatic: true,
      contentHash: notice.sourceHash,
      sourceSnapshot: latestImported,
      metadata: incoming.metadata,
      lastCheckedAt: now,
      updatedAt: now,
    };
    const previously = editableSnapshot(current);
    const changedFields = Object.keys(latestImported).filter(
      (field) =>
        JSON.stringify(priorImported[field]) !==
        JSON.stringify(latestImported[field]),
    );
    for (const field of Object.keys(latestImported)) {
      if (!manualFields.includes(field)) update[field] = latestImported[field];
    }
    const history = Array.isArray(current.revisionHistory)
      ? current.revisionHistory.slice(-49)
      : [];
    history.push({
      at: Timestamp.now(),
      action: "source-updated",
      changedSourceFields: changedFields,
      previous: Object.fromEntries(
        changedFields.map((field) => [field, previously[field]]),
      ),
      sourceHash: notice.sourceHash,
    });
    update.revisionHistory = history;
    transaction.update(ref, update);
    return "updated";
  });
}

async function pruneNotices(): Promise<{
  deleted: number;
  protectedByFeatured: number;
}> {
  const db = getFirebaseAdminFirestore();
  const collection = db.collection(COLLECTION);
  let cursor: QueryDocumentSnapshot | null = null;
  let deleted = 0;
  let protectedByFeatured = 0;
  let hasMore = true;

  while (hasMore) {
    let query = collection.orderBy(FieldPath.documentId()).limit(100);
    if (cursor) query = query.startAfter(cursor);
    const page = await query.get();
    hasMore = page.docs.length === 100;
    cursor = page.docs.at(-1) ?? null;

    const results = await Promise.all(
      page.docs.map(async (candidate) => {
        const ref = collection.doc(candidate.id);
        const tombstoneRef = db
          .collection("cbse_notice_tombstones")
          .doc(candidate.id);
        return db.runTransaction(async (transaction) => {
          const [fresh, tombstone] = await Promise.all([
            transaction.get(ref),
            transaction.get(tombstoneRef),
          ]);
          if (!fresh.exists || tombstone.exists)
            return { deleted: false, protected: false };

          const data = fresh.data() ?? {};
          const expiresAt = cbseNoticeExpiresAt(data, fresh.createTime);
          const expired = expiresAt !== null && expiresAt <= Date.now();
          if (data.isFeatured === true)
            return { deleted: false, protected: expired };
          if (!expired) {
            if (
              expiresAt !== null &&
              data.expiresAt?.toMillis?.() !== expiresAt
            )
              transaction.update(ref, {
                expiresAt: Timestamp.fromMillis(expiresAt),
              });
            return { deleted: false, protected: false };
          }

          transaction.set(tombstoneRef, {
            noticeId: candidate.id,
            reason: "retention-expired",
            deletedAt: FieldValue.serverTimestamp(),
          });
          transaction.delete(ref);
          return { deleted: true, protected: false };
        });
      }),
    );
    deleted += results.filter((result) => result.deleted).length;
    protectedByFeatured += results.filter((result) => result.protected).length;
  }
  return { deleted, protectedByFeatured };
}

export async function runCbseNoticeSync(
  trigger: "cron" | "manual",
): Promise<SyncResult> {
  const db = getFirebaseAdminFirestore();
  const runId = randomUUID();
  const runRef = db.collection("cbse_sync_runs").doc(runId);
  const lockRef = db.doc(CONTROL);
  const started = new Date();
  const admission = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(lockRef);
    const state = snapshot.data() ?? {};
    const lockUntil = state.lockUntil?.toMillis?.() ?? 0;
    if (lockUntil > Date.now()) return "already-running" as const;
    if (
      state.lastSyncDay === indiaDateKey(started) &&
      state.lastStatus !== "failed"
    )
      return "already-ran-today" as const;
    transaction.set(
      lockRef,
      {
        running: true,
        runId,
        trigger,
        startedAt: FieldValue.serverTimestamp(),
        lockUntil: Timestamp.fromMillis(Date.now() + 8 * 60 * 1000),
      },
      { merge: true },
    );
    transaction.create(runRef, {
      runId,
      trigger,
      status: "running",
      startedAt: FieldValue.serverTimestamp(),
      sourceResults: [],
      imported: 0,
      updated: 0,
      unchanged: 0,
      retentionDeleted: 0,
      protectedByFeatured: 0,
      failedSources: [],
    });
    return "started" as const;
  });

  if (admission !== "started") {
    return {
      runId,
      status: admission,
      imported: 0,
      updated: 0,
      unchanged: 0,
      retentionDeleted: 0,
      protectedByFeatured: 0,
      failedSources: [],
      startedAt: null,
      completedAt: null,
    };
  }

  let imported = 0;
  let updated = 0;
  let unchanged = 0;
  let retentionDeleted = 0;
  let protectedByFeatured = 0;
  const failedSources: SyncResult["failedSources"] = [];
  const sourceResults: Array<{
    name: string;
    url: string;
    fetched: number;
    error?: string;
  }> = [];
  try {
    type SettledSource = PromiseSettledResult<{
      source: (typeof SOURCE_PAGES)[number];
      result: SourceFetchResult;
    }>;
    const sourceResultsSettled: SettledSource[] = new Array(
      SOURCE_PAGES.length,
    );
    // Fetch CBSE's two main-site listings serially to reduce concurrent
    // requests that can trigger source-side rate or security rejection.
    for (let index = 0; index < SOURCE_PAGES.length; index += 1) {
      const source = SOURCE_PAGES[index];
      if (
        index > 0 &&
        new URL(source.url).hostname ===
          new URL(SOURCE_PAGES[index - 1].url).hostname
      )
        await new Promise((resolve) => setTimeout(resolve, 750));
      const [settled] = await Promise.allSettled([
        (async () => ({ source, result: await fetchSource(source) }))(),
      ]);
      sourceResultsSettled[index] = settled;
    }
    const notices = new Map<string, ImportedNotice>();
    sourceResultsSettled.forEach((result, index) => {
      const source = SOURCE_PAGES[index];
      if (result.status === "rejected") {
        const error =
          result.reason instanceof Error
            ? result.reason.message
            : "The source could not be fetched.";
        failedSources.push({ name: source.name, url: source.url, error });
        sourceResults.push({
          name: source.name,
          url: source.url,
          fetched: 0,
          error,
        });
        return;
      }
      const entries = result.value.result.notices;
      failedSources.push(...result.value.result.failures);
      sourceResults.push({
        name: source.name,
        url: source.url,
        fetched: entries.length,
        ...(result.value.result.failures.length
          ? {
              error: `${result.value.result.failures.length} archive page(s) failed.`,
            }
          : {}),
      });
      for (const entry of entries) {
        const previous = notices.get(entry.noticeId);
        if (previous) {
          const mergedAttachments = new Map(
            [...previous.attachments, ...entry.attachments].map((item) => [
              item.originalUrl,
              item,
            ]),
          );
          previous.attachments = [...mergedAttachments.values()];
          previous.languages = [
            ...new Set([...previous.languages, ...entry.languages]),
          ];
          previous.categories = [
            ...new Set([...previous.categories, ...entry.categories]),
          ];
          previous.tags = [...new Set([...previous.tags, ...entry.tags])];
          previous.metadata.sources = [
            ...new Set([
              ...(Array.isArray(previous.metadata.sources)
                ? (previous.metadata.sources as string[])
                : [String(previous.metadata.listingUrl)]),
              source.url,
            ]),
          ].sort();
          previous.sourceHash = sha256(
            JSON.stringify({
              title: previous.title,
              description: previous.description,
              noticeNumber: previous.noticeNumber,
              publicationDate: previous.publicationDate,
              effectiveDate: previous.effectiveDate,
              categories: previous.categories,
              tags: previous.tags,
              targetAudience: previous.targetAudience,
              classes: previous.classes,
              subjects: previous.subjects,
              academicSession: previous.academicSession,
              attachments: previous.attachments,
              languages: previous.languages,
              originalNoticeUrl: previous.originalNoticeUrl,
              sources: previous.metadata.sources,
            }),
          );
        } else notices.set(entry.noticeId, entry);
      }
    });

    const entries = [...notices.values()].filter(isInScope);
    let cursor = 0;
    const worker = async () => {
      while (cursor < entries.length) {
        const entry = entries[cursor++];
        try {
          const outcome = await saveNotice(entry);
          if (outcome === "imported") imported += 1;
          else if (outcome === "updated") updated += 1;
          else unchanged += 1;
        } catch (error) {
          failedSources.push({
            name: `Notice ${entry.noticeId}`,
            url: entry.sourcePageUrl,
            error:
              error instanceof Error
                ? error.message
                : "Notice could not be saved.",
          });
        }
      }
    };
    await Promise.all(
      Array.from({ length: Math.min(8, entries.length) }, () => worker()),
    );
    const retention = await pruneNotices();
    retentionDeleted = retention.deleted;
    protectedByFeatured = retention.protectedByFeatured;
    const completed = new Date();
    const status = failedSources.length
      ? imported + updated + unchanged
        ? "partial"
        : "failed"
      : "succeeded";
    const finalResult: SyncResult = {
      runId,
      status,
      imported,
      updated,
      unchanged,
      retentionDeleted,
      protectedByFeatured,
      failedSources,
      startedAt: started.toISOString(),
      completedAt: completed.toISOString(),
    };
    await Promise.all([
      runRef.update({
        status,
        sourceResults,
        imported,
        updated,
        unchanged,
        retentionDeleted,
        protectedByFeatured,
        failedSources,
        completedAt: FieldValue.serverTimestamp(),
        durationMs: completed.getTime() - started.getTime(),
      }),
      lockRef.set(
        {
          running: false,
          lastRunId: runId,
          lastStatus: status,
          lastCompletedAt: FieldValue.serverTimestamp(),
          lastSuccessfulAt:
            status === "succeeded" || status === "partial"
              ? FieldValue.serverTimestamp()
              : null,
          ...(status === "succeeded" || status === "partial"
            ? { lastSyncDay: indiaDateKey(completed) }
            : {}),
          lastSourceResults: sourceResults,
          lastFailedSources: failedSources,
          lastImported: imported,
          lastUpdated: updated,
          lastUnchanged: unchanged,
          lockUntil: Timestamp.fromMillis(0),
        },
        { merge: true },
      ),
    ]);
    return finalResult;
  } catch (error) {
    const completed = new Date();
    const failure = {
      name: "sync",
      url: "",
      error:
        error instanceof Error ? error.message : "The synchronization failed.",
    };
    failedSources.push(failure);
    await Promise.allSettled([
      runRef.update({
        status: "failed",
        sourceResults,
        imported,
        updated,
        unchanged,
        failedSources,
        completedAt: FieldValue.serverTimestamp(),
      }),
      lockRef.set(
        {
          running: false,
          lastRunId: runId,
          lastStatus: "failed",
          lastCompletedAt: FieldValue.serverTimestamp(),
          lastSourceResults: sourceResults,
          lastImported: imported,
          lastUpdated: updated,
          lastUnchanged: unchanged,
          lastFailedSources: failedSources,
          lockUntil: Timestamp.fromMillis(0),
        },
        { merge: true },
      ),
    ]);
    return {
      runId,
      status: "failed",
      imported,
      updated,
      unchanged,
      retentionDeleted,
      protectedByFeatured,
      failedSources,
      startedAt: started.toISOString(),
      completedAt: completed.toISOString(),
    };
  }
}
