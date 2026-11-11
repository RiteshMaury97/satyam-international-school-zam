"use client";

import { Button } from "@/components/shared/ui/Button";

import { useState } from "react";
import Image from "next/image";

type UploadedAsset = {
  secure_url: string;
  public_id: string;
  format?: string;
  resource_type?: string;
  bytes?: number;
  original_filename?: string;
};

type FileUploadProps = {
  folder: string;
  accept?: string;
  maxBytes?: number;
  compact?: boolean;
  onUploaded?: (asset: UploadedAsset) => void;
};

type SignResponse = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  overwrite: boolean;
  error?: string;
};

export function FileUpload({
  folder,
  accept = "image/*,application/pdf",
  maxBytes,
  compact = false,
  onUploaded,
}: FileUploadProps) {
  const [progress, setProgress] = useState(0);
  const [asset, setAsset] = useState<UploadedAsset | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function upload(file: File) {
    setError("");
    setAsset(null);
    setProgress(0);
    if (maxBytes && file.size > maxBytes) {
      setError(
        `Choose a file smaller than ${Math.floor(maxBytes / (1024 * 1024))} MB.`,
      );
      return;
    }
    setLoading(true);

    try {
      const signResponse = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      });
      const signData: SignResponse = await signResponse.json();
      if (!signResponse.ok)
        throw new Error(signData.error || "Could not prepare the upload.");

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signData.apiKey);
      formData.append("timestamp", String(signData.timestamp));
      formData.append("folder", signData.folder);
      formData.append("overwrite", String(signData.overwrite));
      formData.append("signature", signData.signature);

      const uploaded = await new Promise<UploadedAsset>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open(
          "POST",
          `https://api.cloudinary.com/v1_1/${signData.cloudName}/auto/upload`,
        );
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable)
            setProgress(Math.round((event.loaded / event.total) * 100));
        };
        xhr.onload = () => {
          const result = JSON.parse(xhr.responseText) as UploadedAsset & {
            error?: { message?: string };
          };
          if (xhr.status >= 200 && xhr.status < 300) resolve(result);
          else
            reject(
              new Error(result.error?.message || "Cloudinary upload failed."),
            );
        };
        xhr.onerror = () =>
          reject(new Error("Network error while uploading the file."));
        xhr.send(formData);
      });

      const saveResponse = await fetch("/api/admin/mediaAssets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secure_url: uploaded.secure_url,
          public_id: uploaded.public_id,
          format: uploaded.format || "",
          resource_type: uploaded.resource_type || "",
          bytes: uploaded.bytes || 0,
          folder,
        }),
      });
      const saved = (await saveResponse.json()) as { error?: string };
      if (!saveResponse.ok)
        throw new Error(
          saved.error || "The upload metadata could not be saved.",
        );

      setAsset(uploaded);
      onUploaded?.(uploaded);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Upload failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className={
        compact ? "min-w-0" : "rounded-2xl border border-border bg-white p-5"
      }
    >
      {!compact && (
        <label
          className="text-sm font-medium leading-5 mb-3 block"
          htmlFor={`upload-${folder}`}
        >
          Upload file
        </label>
      )}
      <input
        id={`upload-${folder}`}
        aria-label="Upload file"
        type="file"
        accept={accept}
        disabled={loading}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
        className={
          compact
            ? "block w-full text-sm text-text-secondary file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-brand-action/50 file:bg-white file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-action"
            : "block w-full text-sm text-text-secondary file:mr-4 file:rounded-lg file:border-0 file:bg-background-secondary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-text-secondary"
        }
      />
      {loading && (
        <div className="mt-4" aria-live="polite">
          <div className="mb-2 flex justify-between text-xs text-text-muted">
            <span>Uploading</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-background-secondary">
            <div
              className="h-full bg-brand-deep transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-status-danger">
          {error}
        </p>
      )}
      {asset && (
        <div className="mt-4 flex items-start gap-3">
          {asset.format &&
            ["jpg", "jpeg", "png", "webp", "gif", "avif"].includes(
              asset.format.toLowerCase(),
            ) && (
              <Image
                src={asset.secure_url}
                alt="Uploaded image preview"
                width={80}
                height={80}
                unoptimized
                className="h-20 w-20 rounded-lg object-cover"
              />
            )}
          <div className="min-w-0 text-sm">
            <p className="font-semibold text-status-success">Upload complete</p>
            <p className="mt-1 break-all text-text-muted">{asset.public_id}</p>
            <Button variant="custom"
              type="button"
              onClick={() =>
                void navigator.clipboard.writeText(asset.secure_url)
              }
              className="mt-2 text-brand-deep underline"
            >
              Copy secure URL
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
