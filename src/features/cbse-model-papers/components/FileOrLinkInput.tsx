"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";
import { FieldLabel } from "@/components/shared/form/Field";
import { RadioGroup, RadioGroupItem } from "@/components/shared/ui/RadioGroup";
import { useState } from "react";
import type { ModelPaperFile } from "@/features/cbse-model-papers/schema";

type Props = {
  label: string;
  value: ModelPaperFile | null;
  required?: boolean;
  sessionId: string;
  classId: string;
  subjectId: string;
  onChange: (file: ModelPaperFile | null) => void;
};

export function FileOrLinkInput({
  label,
  value,
  required = false,
  sessionId,
  classId,
  subjectId,
  onChange,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");

  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (
      file.type !== "application/pdf" ||
      file.size > 15 * 1024 * 1024 ||
      file.size === 0
    ) {
      setError("Choose a PDF no larger than 15 MB.");
      return;
    }
    if (!sessionId || !classId || !subjectId) {
      setError("Select a session, class, and subject before uploading.");
      return;
    }
    setBusy(true);
    const form = new FormData();
    form.set("file", file);
    form.set("sessionId", sessionId);
    form.set("classId", classId);
    form.set("subjectId", subjectId);
    try {
      const response = await fetch("/api/admin/cbse-model-papers/upload", {
        method: "POST",
        body: form,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Upload failed.");
      setPreviewUrl(URL.createObjectURL(file));
      onChange({ sourceType: "upload", url: "", ...data });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset className="space-y-2 rounded-xl border border-slate-200 p-4">
      <legend className="px-1 text-sm font-semibold">
        {label}
        {required ? " *" : " (optional)"}
      </legend>
      <RadioGroup
        aria-label={`${label} source`}
        value={value?.sourceType === "link" ? "link" : "upload"}
        onValueChange={(source) => {
          if (source === "link") {
            setPreviewUrl("");
            onChange({ sourceType: "link", url: "" });
          } else {
            setError("");
            if (value?.sourceType === "link") onChange(null);
          }
        }}
        className="flex-row gap-4 text-sm"
      >
        <FieldLabel className="flex items-center gap-2">
          <RadioGroupItem value="upload" />
          Upload PDF
        </FieldLabel>
        <FieldLabel className="flex items-center gap-2">
          <RadioGroupItem value="link" />
          Document Link
        </FieldLabel>
      </RadioGroup>
      {value?.sourceType === "link" ? (
        <div className="flex flex-wrap gap-2">
          <input
            aria-label={`${label} HTTPS link`}
            type="url"
            required={required}
            placeholder="https://.../document.pdf"
            className="min-w-0 flex-1 rounded-lg border p-2 text-sm"
            value={value.url}
            onChange={(e) =>
              onChange({ sourceType: "link", url: e.target.value })
            }
          />
          <button
            type="button"
            className="rounded-lg border px-3 py-2 text-sm"
            onClick={() => {
              try {
                const url = new URL(value.url);
                if (url.protocol !== "https:" || url.username || url.password)
                  throw new Error();
                window.open(value.url, "_blank", "noopener,noreferrer");
                setError("");
              } catch {
                setError("Enter a valid HTTPS link before testing it.");
              }
            }}
          >
            Test link
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <input
            aria-label={`Upload ${label} PDF`}
            type="file"
            accept="application/pdf,.pdf"
            disabled={busy}
            onChange={(e) => void upload(e.target.files?.[0])}
          />
          <p className="text-xs text-slate-500">
            PDF only, maximum 15 MB.{" "}
            {busy
              ? "Uploading…"
              : value?.fileName
                ? `${value.fileName} (${(Number(value.fileSize) / (1024 * 1024)).toFixed(1)} MB)`
                : "No file selected."}
          </p>
          {previewUrl && (
            <a
              href={previewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-800 underline"
            >
              Preview uploaded PDF
            </a>
          )}
        </div>
      )}
      {value && (
        <button
          type="button"
          className="text-sm font-semibold text-red-700 underline"
          onClick={() => {
            if (previewUrl) URL.revokeObjectURL(previewUrl);
            setPreviewUrl("");
            onChange(null);
          }}
        >
          Remove / replace
        </button>
      )}
      <ToastOnMessage message={error} variant="error" />
    </fieldset>
  );
}
