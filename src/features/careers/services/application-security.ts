import "server-only";
import { randomUUID } from "node:crypto";
import { sha256Hex } from "@/lib/server/request";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminFirestore } from "@/lib/firebase-admin";
import {
  deleteImageKitFile,
  ImageKitUploadError,
  uploadImageKitFile,
} from "@/lib/imagekit";
import { validateCareerFile, type CareerFileKind } from "./document-validation";

export type UploadedCareerFile = {
  id: string;
  publicId: string;
  fileId: string;
  url: string;
  storageProvider: "imagekit";
  format: string;
  name: string;
  contentType: string;
  size: number;
};
function careerRateLimitRef(ip: string) {
  return getFirebaseAdminFirestore()
    .collection("careerRateLimits")
    .doc(sha256Hex(ip));
}
export async function verifyCareerTurnstile(
  token: string,
  ip: string,
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  if (!secret && !siteKey) return true;
  if (!secret || !siteKey) return false;
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token, remoteip: ip });
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    },
  );
  const result = (await response.json()) as { success?: boolean };
  return response.ok && result.success === true;
}
export async function allowCareerSubmission(ip: string): Promise<boolean> {
  const db = getFirebaseAdminFirestore();
  const ref = careerRateLimitRef(ip);
  const now = Date.now();
  const configuredLimit = Number.parseInt(
    process.env.CAREER_RATE_LIMIT_MAX || "10",
    10,
  );
  const limit = Number.isFinite(configuredLimit)
    ? Math.min(Math.max(configuredLimit, 1), 100)
    : 10;
  const configuredWindow = Number.parseInt(
    process.env.CAREER_RATE_LIMIT_WINDOW_MS || String(60 * 60_000),
    10,
  );
  const windowMs = Number.isFinite(configuredWindow)
    ? Math.min(Math.max(configuredWindow, 60_000), 24 * 60 * 60_000)
    : 60 * 60_000;
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.data();
    const start =
      typeof data?.windowStart === "number" ? data.windowStart : now;
    const count = typeof data?.count === "number" ? data.count : 0;
    if (!snap.exists || now - start > windowMs) {
      tx.set(ref, {
        windowStart: now,
        count: 1,
        updatedAt: FieldValue.serverTimestamp(),
      });
      return true;
    }
    if (count >= limit) return false;
    tx.update(ref, {
      count: count + 1,
      updatedAt: FieldValue.serverTimestamp(),
    });
    return true;
  });
}
export async function releaseCareerSubmission(ip: string): Promise<void> {
  const db = getFirebaseAdminFirestore();
  const ref = careerRateLimitRef(ip);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const count = snap.data()?.count;
    if (!snap.exists || typeof count !== "number" || count <= 0) return;
    tx.update(ref, { count: count - 1, updatedAt: FieldValue.serverTimestamp() });
  });
}

export class CareerDocumentStorageError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
    this.name = "CareerDocumentStorageError";
  }
}
export async function uploadCareerDocument(
  file: File,
  kind: CareerFileKind,
  validatedBuffer?: Buffer,
): Promise<UploadedCareerFile> {
  const buffer = validatedBuffer || Buffer.from(await file.arrayBuffer());
  const extension = validateCareerFile(file.type, file.size, buffer, kind, file.name);
  try {
    const result = await uploadImageKitFile(
      buffer,
      file.name,
      "sis-school/career-applications",
      true,
    );
    return {
      id: randomUUID(),
      publicId: result.filePath,
      fileId: result.fileId,
      url: result.url,
      storageProvider: "imagekit",
      format: result.format || extension,
      name: file.name.slice(0, 180),
      contentType: file.type,
      size: file.size,
    };
  } catch (error) {
    if (error instanceof ImageKitUploadError)
      throw new CareerDocumentStorageError(error.status, error.message);
    if (error instanceof CareerDocumentStorageError) throw error;
    const providerError =
      typeof error === "object" && error !== null && "error" in error &&
      typeof error.error === "object" && error.error !== null
        ? error.error
        : error;
    const status =
      typeof providerError === "object" && providerError !== null &&
      "http_code" in providerError && typeof providerError.http_code === "number"
        ? providerError.http_code
        : 500;
    const message =
      typeof providerError === "object" && providerError !== null &&
      "message" in providerError && typeof providerError.message === "string"
        ? providerError.message
        : error instanceof Error
          ? error.message
          : "ImageKit upload failed.";
    throw new CareerDocumentStorageError(status, message);
  }
}
