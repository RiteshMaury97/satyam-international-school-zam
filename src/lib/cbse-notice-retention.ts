export const CBSE_NOTICE_RETENTION_DAYS = 14;
export const CBSE_NOTICE_RETENTION_MS =
  CBSE_NOTICE_RETENTION_DAYS * 24 * 60 * 60 * 1000;

function timestampMillis(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (!value || typeof value !== "object") return null;
  if ("toMillis" in value && typeof value.toMillis === "function") {
    const parsed = value.toMillis();
    return typeof parsed === "number" && Number.isFinite(parsed)
      ? parsed
      : null;
  }
  if ("toDate" in value && typeof value.toDate === "function") {
    const parsed = value.toDate();
    return parsed instanceof Date ? parsed.getTime() : null;
  }
  return null;
}

export function cbseNoticeExpiresAt(
  data: Record<string, unknown>,
  fallbackCreatedAt?: unknown,
): number | null {
  const createdAt =
    timestampMillis(data.importedAt) ??
    timestampMillis(data.createdAt) ??
    timestampMillis(fallbackCreatedAt);
  return createdAt === null ? null : createdAt + CBSE_NOTICE_RETENTION_MS;
}

export function isCbseNoticeWithinRetention(
  data: Record<string, unknown>,
  fallbackCreatedAt?: unknown,
  now = Date.now(),
): boolean {
  if (data.isFeatured === true) return true;
  const expiresAt = cbseNoticeExpiresAt(data, fallbackCreatedAt);
  return expiresAt === null || expiresAt > now;
}
