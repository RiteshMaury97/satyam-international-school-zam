import "server-only";
import { createHmac, randomUUID } from "node:crypto";

export type ImageKitAsset = {
  fileId: string;
  filePath: string;
  url: string;
  name: string;
  format: string;
  fileType: string;
  size: number;
};

export class ImageKitUploadError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ImageKitUploadError";
  }
}

type ImageKitUploadResponse = {
  fileId?: string;
  filePath?: string;
  url?: string;
  name?: string;
  fileType?: string;
  size?: number;
  fileTypeExtension?: string;
  message?: string;
};

type ImageKitFileDetails = {
  fileId?: string;
  filePath?: string;
  url?: string;
  name?: string;
  size?: number;
  fileTypeExtension?: string;
};

function privateKey() {
  const key = process.env.IMAGEKIT_PRIVATE_KEY?.trim();
  if (!key) throw new Error("ImageKit private key is not configured.");
  return key;
}

export function getImageKitEndpoint() {
  const endpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT?.trim();
  if (!endpoint) throw new Error("ImageKit URL endpoint is not configured.");
  const parsed = new URL(endpoint);
  if (parsed.protocol !== "https:")
    throw new Error("ImageKit URL endpoint must use HTTPS.");
  return parsed.toString().replace(/\/$/, "");
}

export async function uploadImageKitFile(
  buffer: Buffer,
  fileName: string,
  folder: string,
  isPrivateFile: boolean,
): Promise<ImageKitAsset> {
  const key = privateKey();
  const form = new FormData();
  const bytes = new Uint8Array(buffer.byteLength);
  bytes.set(buffer);
  form.append("file", new Blob([bytes.buffer]), fileName);
  form.append("fileName", `${randomUUID()}-${fileName}`);
  form.append("folder", folder.startsWith("/") ? folder : `/${folder}`);
  form.append("useUniqueFileName", "true");
  form.append("isPrivateFile", String(isPrivateFile));

  const response = await fetch(
    "https://upload.imagekit.io/api/v1/files/upload",
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${key}:`).toString("base64")}`,
      },
      body: form,
      cache: "no-store",
    },
  );
  const payload = (await response
    .json()
    .catch(() => ({}))) as ImageKitUploadResponse;
  if (!response.ok || !payload.fileId || !payload.filePath || !payload.url) {
    throw new ImageKitUploadError(
      response.status,
      payload.message || `ImageKit upload failed (${response.status}).`,
    );
  }

  return {
    fileId: payload.fileId,
    filePath: payload.filePath,
    url: payload.url,
    name: payload.name || fileName,
    format: payload.fileTypeExtension || fileName.split(".").pop() || "",
    fileType: payload.fileType || "non-image",
    size: payload.size || buffer.byteLength,
  };
}

export async function deleteImageKitFile(fileId: string): Promise<void> {
  const key = privateKey();
  const response = await fetch(
    `https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Basic ${Buffer.from(`${key}:`).toString("base64")}`,
      },
      cache: "no-store",
    },
  );
  if (!response.ok && response.status !== 404)
    throw new Error(`ImageKit file deletion failed (${response.status}).`);
}

export async function getImageKitFileDetails(
  fileId: string,
): Promise<ImageKitFileDetails> {
  const response = await fetch(
    `https://api.imagekit.io/v1/files/${encodeURIComponent(fileId)}`,
    {
      headers: {
        Authorization: `Basic ${Buffer.from(`${privateKey()}:`).toString("base64")}`,
      },
      cache: "no-store",
    },
  );
  const payload = (await response.json().catch(() => ({}))) as ImageKitFileDetails & { message?: string };
  if (!response.ok)
    throw new Error(payload.message || `ImageKit file lookup failed (${response.status}).`);
  return payload;
}

export function createImageKitSignedUrl(
  url: string,
  expiresInSeconds = 180,
  attachment = false,
  fileName?: string,
): string {
  const endpoint = getImageKitEndpoint();
  const privateApiKey = privateKey();
  const parsed = new URL(url);
  if (parsed.origin !== new URL(endpoint).origin)
    throw new Error(
      "The file is not hosted by the configured ImageKit endpoint.",
    );
  const endpointPath = new URL(endpoint).pathname.replace(/\/$/, "");
  if (!parsed.pathname.startsWith(`${endpointPath}/`))
    throw new Error(
      "The file path is outside the configured ImageKit endpoint.",
    );
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const path = parsed.pathname.slice(endpointPath.length + 1);
  const signature = createHmac("sha1", privateApiKey)
    .update(`${path}${expiresAt}`)
    .digest("hex");
  if (attachment) parsed.searchParams.set("ik-attachment", "true");
  if (fileName)
    parsed.searchParams.set(
      "ik-attachment-filename",
      fileName.replace(/\.[^.]+$/, "").slice(0, 160),
    );
  parsed.searchParams.set("ik-t", String(expiresAt));
  parsed.searchParams.set("ik-s", signature);
  return parsed.toString();
}
