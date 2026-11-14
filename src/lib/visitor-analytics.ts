import "server-only";
import { createHash, createHmac } from "node:crypto";
import { STATIC_PUBLIC_ROUTES } from "@/config/navigation";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";

const REGISTER_COUNT = 1024;
const REGISTER_BITS = BigInt(10);
const HASH_BITS = BigInt(64);
const ONE = BigInt(1);
const VISITABLE_PATHS = new Set([
  ...STATIC_PUBLIC_ROUTES,
  "/",
  "/sis-memories",
  "/contact/contact-us",
  "/contact/enquiry",
  "/contact/parent-complaint-box",
  "/contact/student-complaint-box",
  "/mandatory-public-disclosure",
  "/notices",
  "/online-admission-form",
  "/privacy-policy",
  "/fee-payment",
  "/fee-structure",
]);
const ABOUT_SLUGS = new Set([
  "about-school",
  "directors-desk",
  "general-instruction",
  "principal-desk",
  "student-leadership",
  "special-features",
]);
const LEADERSHIP_SLUGS = new Set(["founder", "vice-principal", "coordinator"]);
const SCHOOL_INFO_SLUGS = new Set([
  "admission-procedure",
  "academic-system",
  "co-curricular-activities",
  "mode-of-admission",
  "school-uniform",
  "transport-facility",
  "school-awards",
  "mandatory-public-disclosure",
  "class-time-table",
  "model-paper",
  "annual-exam-time-table",
  "half-yearly-time-table",
]);

export type VisitorStats = {
  pageViews: number;
  allPageViews: number;
  pageUniqueVisitors: number;
  uniqueVisitors: number;
  chromeVisitors: number;
};

function safeCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : 0;
}

function registersFrom(value: unknown): number[] {
  if (!Array.isArray(value) || value.length !== REGISTER_COUNT)
    return Array(REGISTER_COUNT).fill(0);
  return value.map((entry) =>
    typeof entry === "number"
      ? Math.min(64, Math.max(0, Math.floor(entry)))
      : 0,
  );
}

function addHash(registers: number[], value: bigint): number[] {
  const index = Number(value >> (HASH_BITS - REGISTER_BITS));
  const suffix = value & ((ONE << (HASH_BITS - REGISTER_BITS)) - ONE);
  const bits = suffix.toString(2);
  const rank = bits === "0" ? 55 : 55 - bits.length;
  const next = [...registers];
  next[index] = Math.max(next[index], rank);
  return next;
}

function estimateUnique(registers: number[]): number {
  const sum = registers.reduce((total, rank) => total + 2 ** -rank, 0);
  const empty = registers.filter((rank) => rank === 0).length;
  const estimate =
    ((0.7213 / (1 + 1.079 / REGISTER_COUNT)) * REGISTER_COUNT ** 2) / sum;
  const corrected =
    estimate <= 2.5 * REGISTER_COUNT && empty > 0
      ? REGISTER_COUNT * Math.log(REGISTER_COUNT / empty)
      : estimate;
  return Math.max(0, Math.round(corrected));
}

export function normalizeTrackedPath(value: unknown): string | null {
  if (
    typeof value !== "string" ||
    value.length > 180 ||
    !value.startsWith("/") ||
    value.startsWith("//")
  )
    return null;
  const path =
    value
      .split(/[?#]/, 1)[0]
      .replace(/\/{2,}/g, "/")
      .replace(/\/$/, "") || "/";
  if (VISITABLE_PATHS.has(path)) return path;
  if (/^\/sis-memories\/[A-Za-z0-9_-]{1,80}$/.test(path))
    return "/sis-memories/[album]";
  const aboutMatch = path.match(/^\/about\/([a-z0-9-]+)$/);
  if (aboutMatch && ABOUT_SLUGS.has(aboutMatch[1])) return path;
  const leadershipMatch = path.match(/^\/leadership\/([a-z0-9-]+)$/);
  if (leadershipMatch && LEADERSHIP_SLUGS.has(leadershipMatch[1])) return path;
  const infoMatch = path.match(/^\/school-info\/([a-z0-9-]+)$/);
  if (infoMatch && SCHOOL_INFO_SLUGS.has(infoMatch[1])) return path;
  return null;
}

export function normalizePublicPagePath(value: unknown): string | null {
  if (
    typeof value !== "string" ||
    value.length > 180 ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\u0000-\u001f\\]/.test(value)
  )
    return null;
  const path =
    value
      .split(/[?#]/, 1)[0]
      .replace(/\/{2,}/g, "/")
      .replace(/\/$/, "") || "/";
  if (/^\/(?:api|_next|admin)(?:\/|$)/i.test(path)) return null;
  return path;
}

export async function recordUntrackedPublicPageView(): Promise<number> {
  const db = getFirebaseAdminFirestore();
  const ref = db.collection("siteAnalytics").doc("siteTotals");
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const totalViews = safeCount(snapshot.get("totalViews")) + 1;
    transaction.set(
      ref,
      { totalViews, updatedAt: new Date() },
      { merge: true },
    );
    return totalViews;
  });
}

export function browserFamily(userAgent: string): string {
  if (/\bEdg\//i.test(userAgent)) return "Edge";
  if (/\bOPR\//i.test(userAgent)) return "Opera";
  if (/\b(?:Chrome|CriOS)\//i.test(userAgent)) return "Chrome";
  if (/\b(?:Firefox|FxiOS)\//i.test(userAgent)) return "Firefox";
  if (/\bSafari\//i.test(userAgent)) return "Safari";
  return "Other";
}

function getHashSecret(): string {
  const secret =
    process.env.ANALYTICS_HASH_SECRET || process.env.FIREBASE_ADMIN_PRIVATE_KEY;
  if (!secret)
    throw new Error("Visitor analytics needs a server-side hash secret.");
  return secret.replace(/\\n/g, "\n");
}

function dailyIdentityHash(date: string, ipAddress: string): bigint {
  const digest = createHmac("sha256", getHashSecret())
    .update(`${date}:${ipAddress}`)
    .digest("hex");
  return BigInt(`0x${digest.slice(0, 16)}`);
}

function pageKey(path: string): string {
  return createHash("sha256").update(path).digest("hex").slice(0, 24);
}

export async function recordVisitorPageView(
  path: string,
  ipAddress: string | null,
  browser: string,
): Promise<VisitorStats> {
  const date = new Date().toISOString().slice(0, 10);
  const identity = ipAddress ? dailyIdentityHash(date, ipAddress) : null;
  const key = pageKey(path);
  const db = getFirebaseAdminFirestore();
  const dailyRef = db.collection("siteAnalyticsDaily").doc(date);
  const pageDailyRef = db
    .collection("siteAnalyticsPageDaily")
    .doc(`${date}_${key}`);
  const pageTotalRef = db.collection("siteAnalyticsPages").doc(key);
  const siteTotalRef = db.collection("siteAnalytics").doc("siteTotals");

  return db.runTransaction(async (transaction) => {
    const [
      dailySnapshot,
      pageDailySnapshot,
      pageTotalSnapshot,
      siteTotalSnapshot,
    ] = await Promise.all([
      transaction.get(dailyRef),
      transaction.get(pageDailyRef),
      transaction.get(pageTotalRef),
      transaction.get(siteTotalRef),
    ]);
    const daily = dailySnapshot.data() ?? {};
    const pageDaily = pageDailySnapshot.data() ?? {};
    const pageTotal = pageTotalSnapshot.data() ?? {};
    const siteTotal = siteTotalSnapshot.data() ?? {};
    const dailyRegisters = registersFrom(daily.uniqueRegisters);
    const dailyChromeRegisters = registersFrom(daily.chromeRegisters);
    const pageRegisters = registersFrom(pageDaily.uniqueRegisters);

    if (identity !== null) {
      const keyedIdentity = BigInt(
        `0x${createHash("sha256").update(`${date}:${identity}`).digest("hex").slice(0, 16)}`,
      );
      dailyRegisters.splice(
        0,
        REGISTER_COUNT,
        ...addHash(dailyRegisters, keyedIdentity),
      );
      pageRegisters.splice(
        0,
        REGISTER_COUNT,
        ...addHash(pageRegisters, keyedIdentity),
      );
      if (browser === "Chrome")
        dailyChromeRegisters.splice(
          0,
          REGISTER_COUNT,
          ...addHash(dailyChromeRegisters, keyedIdentity),
        );
    }

    const pageViews = safeCount(pageTotal.views) + 1;
    const allPageViews = safeCount(siteTotal.totalViews) + 1;
    const pageUniqueVisitors = estimateUnique(pageRegisters);
    const uniqueVisitors = estimateUnique(dailyRegisters);
    const chromeVisitors = estimateUnique(dailyChromeRegisters);
    const timestamp = new Date();

    transaction.set(dailyRef, {
      date,
      views: safeCount(daily.views) + 1,
      uniqueRegisters: dailyRegisters,
      chromeRegisters: dailyChromeRegisters,
      uniqueVisitors,
      chromeVisitors,
      updatedAt: timestamp,
    });
    transaction.set(pageDailyRef, {
      date,
      page: path,
      views: safeCount(pageDaily.views) + 1,
      uniqueRegisters: pageRegisters,
      uniqueVisitors: pageUniqueVisitors,
      updatedAt: timestamp,
    });
    transaction.set(pageTotalRef, {
      page: path,
      views: pageViews,
      updatedAt: timestamp,
    });
    transaction.set(siteTotalRef, {
      totalViews: allPageViews,
      updatedAt: timestamp,
    });

    return {
      pageViews,
      allPageViews,
      pageUniqueVisitors,
      uniqueVisitors,
      chromeVisitors,
    };
  });
}
