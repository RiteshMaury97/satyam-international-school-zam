import "server-only";
import { unstable_cache } from "next/cache";
import { z } from "zod";
import { getCertificatePortalFirestore } from "@/lib/certificate-portal/firebase";

const sessionSchema = z.object({
  session: z.string().min(1),
  certificates: z.number().int().nonnegative(),
  downloads: z.number().int().nonnegative(),
});
const availableSchema = z.object({
  status: z.literal("available"),
  totalStudents: z.number().int().nonnegative(),
  totalCertificates: z.number().int().nonnegative(),
  publishedCertificates: z.number().int().nonnegative(),
  pendingApprovals: z.number().int().nonnegative(),
  totalDownloads: z.number().int().nonnegative(),
  downloadsBySession: z.array(
    sessionSchema.pick({ session: true, downloads: true }),
  ),
  certificatesBySession: z.array(sessionSchema),
  fetchedAt: z.string().datetime(),
});
export const certificatePortalStatsSchema = z.discriminatedUnion("status", [
  availableSchema,
  z.object({ status: z.literal("unavailable") }),
  z.object({ status: z.literal("not_connected") }),
]);
export type CertificatePortalStats = z.infer<
  typeof certificatePortalStatsSchema
>;

const CACHE_TAG = "certificate-portal-stats";
const CACHE_TTL_SECONDS = 300;
const FETCH_TIMEOUT_MS = 4_500;

export function normalizeSessionLabel(value: string): string {
  const match = value.trim().match(/^(\d{2}|\d{4})[-/](\d{2}|\d{4})$/);
  if (!match) return value.trim();
  const start = match[1].length === 2 ? `20${match[1]}` : match[1];
  const end =
    match[2].length === 2 ? `${start.slice(0, 2)}${match[2]}` : match[2];
  return `${start}-${end}`;
}

function sessionSpellings(label: string): string[] {
  const [start, end] = label.split("-");
  return [...new Set([label, `${start}-${end.slice(-2)}`])];
}

async function withTimeout<T>(promise: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("portal-timeout")),
          FETCH_TIMEOUT_MS,
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function fetchCertificatePortalStats(): Promise<CertificatePortalStats> {
  const db = getCertificatePortalFirestore();
  if (!db) throw new Error("portal-credentials-invalid");

  const [
    studentsCount,
    certificateCount,
    publishedCount,
    pendingCount,
    sessions,
  ] = await Promise.all([
    db.collection("students").count().get(),
    db.collection("certificates").count().get(),
    db
      .collection("certificates")
      .where("status", "==", "published")
      .count()
      .get(),
    db
      .collection("certificates")
      .where("status", "==", "pending")
      .count()
      .get(),
    db
      .collection("certificateDownloadSessions")
      .select("session", "totalDownloads")
      .get(),
  ]);

  const downloadsByLabel = new Map<string, number>();
  let totalDownloads = 0;
  for (const doc of sessions.docs) {
    const downloads = doc.get("totalDownloads");
    const safeDownloads =
      typeof downloads === "number" && Number.isFinite(downloads)
        ? Math.max(0, Math.floor(downloads))
        : 0;
    totalDownloads += safeDownloads;
    const session = doc.get("session");
    if (typeof session !== "string" || !session.trim()) continue;
    const normalized = normalizeSessionLabel(session);
    downloadsByLabel.set(
      normalized,
      (downloadsByLabel.get(normalized) ?? 0) + safeDownloads,
    );
  }

  const labels = [...downloadsByLabel.keys()].sort((a, b) =>
    b.localeCompare(a),
  );
  const certificatesBySession = await Promise.all(
    labels.map(async (session) => {
      const result = await db
        .collection("certificates")
        .where("session", "in", sessionSpellings(session))
        .count()
        .get();
      return {
        session,
        certificates: result.data().count,
        downloads: downloadsByLabel.get(session) ?? 0,
      };
    }),
  );

  return certificatePortalStatsSchema.parse({
    status: "available",
    totalStudents: studentsCount.data().count,
    totalCertificates: certificateCount.data().count,
    publishedCertificates: publishedCount.data().count,
    pendingApprovals: pendingCount.data().count,
    totalDownloads,
    downloadsBySession: certificatesBySession.map(({ session, downloads }) => ({
      session,
      downloads,
    })),
    certificatesBySession,
    fetchedAt: new Date().toISOString(),
  });
}

const getCachedCertificatePortalStats = unstable_cache(
  () => withTimeout(fetchCertificatePortalStats()),
  ["certificate-portal-stats-v1"],
  { revalidate: CACHE_TTL_SECONDS, tags: [CACHE_TAG] },
);

export async function getCertificatePortalStats(): Promise<CertificatePortalStats> {
  if (
    !process.env.CERT_PORTAL_FIREBASE_SERVICE_ACCOUNT_BASE64 &&
    !(
      process.env.CERT_PORTAL_FIREBASE_PROJECT_ID &&
      process.env.CERT_PORTAL_FIREBASE_CLIENT_EMAIL &&
      process.env.CERT_PORTAL_FIREBASE_PRIVATE_KEY
    )
  )
    return { status: "not_connected" };
  try {
    return certificatePortalStatsSchema.parse(
      await getCachedCertificatePortalStats(),
    );
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "unknown";
    console.error("Certificate portal analytics unavailable", { code });
    return { status: "unavailable" };
  }
}

export const certificatePortalCacheTag = CACHE_TAG;
export const certificatePortalCacheTtlSeconds = CACHE_TTL_SECONDS;
