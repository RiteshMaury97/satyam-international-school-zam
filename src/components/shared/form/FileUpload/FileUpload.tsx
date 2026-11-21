"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { FieldLabel } from "@/components/shared/form/Field";
import { useState } from "react";
import Image from "next/image";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment";
import { Copy } from "lucide-react";

type UploadedAsset = {
  secure_url: string;
  public_id: string;
  file_id?: string;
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

type UploadResponse = UploadedAsset & { error?: string };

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
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const uploaded = await new Promise<UploadedAsset>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", "/api/admin/imagekit/upload");
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable)
            setProgress(Math.round((event.loaded / event.total) * 100));
        };
        xhr.onload = () => {
          const result = JSON.parse(xhr.responseText) as UploadResponse;
          if (xhr.status >= 200 && xhr.status < 300) resolve(result);
          else reject(new Error(result.error || "ImageKit upload failed."));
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
          file_id: uploaded.file_id,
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
        <FieldLabel
          className="text-sm font-medium leading-5 mb-3 block"
          htmlFor={`upload-${folder}`}
        >
          Upload file
        </FieldLabel>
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
      <ToastOnMessage message={error} variant="error" />
      {asset && (
        <Attachment className="mt-4 border-border">
          <AttachmentMedia
            variant={
              asset.format &&
              ["jpg", "jpeg", "png", "webp", "gif", "avif"].includes(
                asset.format.toLowerCase(),
              )
                ? "image"
                : "icon"
            }
            className="size-12"
          >
            {asset.format &&
            ["jpg", "jpeg", "png", "webp", "gif", "avif"].includes(
              asset.format.toLowerCase(),
            ) ? (
              <Image
                src={asset.secure_url}
                alt="Uploaded image preview"
                width={48}
                height={48}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : undefined}
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>
              {asset.original_filename || asset.public_id}
            </AttachmentTitle>
            <AttachmentDescription className="text-status-success">
              Upload complete · {asset.public_id}
            </AttachmentDescription>
          </AttachmentContent>
          <AttachmentActions>
            <AttachmentAction
              aria-label="Copy secure URL"
              title="Copy secure URL"
              onClick={() =>
                void navigator.clipboard.writeText(asset.secure_url)
              }
            >
              <Copy aria-hidden="true" />
            </AttachmentAction>
          </AttachmentActions>
        </Attachment>
      )}
    </section>
  );
}
