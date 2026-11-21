"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { useState } from "react";

export function ProfilePhotoUpload({
  onUploaded,
}: {
  onUploaded: (url: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (file.size > 2 * 1024 * 1024) {
      setError("Choose an image no larger than 2 MB.");
      return;
    }
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/profile/photo", {
        method: "POST",
        body,
      });
      const result = (await response.json()) as {
        url?: string;
        error?: string;
      };
      if (!response.ok || !result.url)
        throw new Error(result.error || "Photo upload failed.");
      onUploaded(result.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Photo upload failed.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div>
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={busy}
        aria-label="Upload profile photo"
        onChange={(event) => void upload(event.target.files?.[0])}
        className="block w-full text-sm file:mr-3 file:rounded-lg file:border file:border-orange-200 file:bg-orange-50 file:px-3 file:py-2 file:font-semibold file:text-orange-800"
      />
      {busy && (
        <p role="status" className="mt-1 text-xs text-slate-500">
          Uploading photo…
        </p>
      )}
      <ToastOnMessage message={error} variant="error" />
    </div>
  );
}
