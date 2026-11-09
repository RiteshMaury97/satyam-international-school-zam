"use client";

import { useCallback, useEffect, useState } from "react";
import { CloudinaryUpload } from "@/components/admin/cloudinary-upload";
import { EmptyState, LoadingRows, api, type RecordData } from "./shared";

export function JsonRecordManager({
  resource,
  title,
  fields,
  onSaved,
}: {
  resource: string;
  title: string;
  fields: string[];
  onSaved: (type: string) => Promise<void>;
}) {
  const [items, setItems] = useState<RecordData[]>([]);
  const [id, setId] = useState("");
  const [record, setRecord] = useState<RecordData>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ items: RecordData[] }>(
        `/api/admin/${resource}`,
      );
      setItems(result.items);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : `${title} could not be loaded.`,
      );
    } finally {
      setLoading(false);
    }
  }, [resource, title]);
  useEffect(() => {
    void load();
  }, [load]);

  function choose(item: RecordData) {
    setId(String(item.id));
    setRecord(
      Object.fromEntries(
        fields.map((field) => [
          field,
          field === "photosJson"
            ? JSON.stringify(item.photos ?? [], null, 2)
            : (item[field] ?? ""),
        ]),
      ),
    );
    setNotice("");
    setError("");
  }

  async function save() {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const values: RecordData = {
        ...record,
        id,
        status: "published",
        published: true,
      };
      await api(`/api/admin/${resource}`, {
        method: "POST",
        body: JSON.stringify(values),
      });
      await onSaved(
        resource === "galleryAlbums" ||
          resource === "galleryPhotos" ||
          resource === "gallery"
          ? "gallery"
          : resource === "calendarEvents" || resource === "notices"
            ? "calendar"
            : resource,
      );
      setNotice(`${title} record saved.`);
      setId("");
      setRecord({});
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The record could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!id) return;
    setSaving(true);
    setError("");
    try {
      await api(`/api/admin/${resource}?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      setId("");
      setRecord({});
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The record could not be deleted.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
      <div className="space-y-4">
        {resource === "staff" && (
          <CloudinaryUpload
            folder="sis-school/staff"
            accept="image/*"
            onUploaded={(asset) =>
              setRecord((current) => ({
                ...current,
                photoUrl: asset.secure_url,
                photoPublicId: asset.public_id,
                photoAlt:
                  current.photoAlt ||
                  `Photo of ${String(current.name || "staff member")}`,
              }))
            }
          />
        )}
        {resource === "documents" && (
          <CloudinaryUpload
            folder="sis-school/documents"
            accept="application/pdf,.pdf"
            onUploaded={(asset) =>
              setRecord((current) => ({
                ...current,
                secure_url: asset.secure_url,
                public_id: asset.public_id,
                fileName: asset.original_filename
                  ? asset.original_filename.toLowerCase().endsWith(".pdf")
                    ? asset.original_filename
                    : `${asset.original_filename}.pdf`
                  : (current.fileName ?? ""),
                bytes: asset.bytes ?? 0,
              }))
            }
          />
        )}
        {fields.map((field) => (
          <label key={field} className="block text-sm font-semibold capitalize">
            {field.replace(/([A-Z])/g, " $1")}
            {["description", "body", "photosJson", "value"].includes(field) ? (
              <textarea
                rows={4}
                value={String(record[field] ?? "")}
                onChange={(e) =>
                  setRecord((current) => ({
                    ...current,
                    [field]: e.target.value,
                  }))
                }
                className="mt-2 w-full rounded-xl border border-border p-3 font-normal"
              />
            ) : (
              <input
                type={
                  field === "order" || field === "bytes" ? "number" : "text"
                }
                value={String(record[field] ?? "")}
                onChange={(e) =>
                  setRecord((current) => ({
                    ...current,
                    [field]:
                      field === "order" || field === "bytes"
                        ? Number(e.target.value)
                        : e.target.value,
                  }))
                }
                className="mt-2 w-full rounded-xl border border-border p-3 font-normal"
              />
            )}
          </label>
        ))}
        {error && (
          <p role="alert" className="text-sm text-status-danger">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="text-sm text-status-success">
            {notice}
          </p>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="btn btn-primary"
          >
            {saving ? "Saving..." : id ? "Update record" : "Create record"}
          </button>
          {id && (
            <button
              type="button"
              onClick={() => void remove()}
              disabled={saving}
              className="btn btn-outline border-status-danger text-status-danger"
            >
              Delete
            </button>
          )}
        </div>
      </div>
      <div>
        <h3 className="mb-3 font-semibold">Existing {title.toLowerCase()}</h3>
        {loading ? (
          <LoadingRows />
        ) : items.length === 0 ? (
          <EmptyState
            title={`No ${title.toLowerCase()} yet`}
            description="Create your first record using the form."
          />
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <button
                key={String(item.id)}
                type="button"
                onClick={() => choose(item)}
                className="block w-full rounded-xl border border-border bg-white p-4 text-left hover:border-border-strong"
              >
                <span className="block font-semibold">
                  {String(item.title ?? item.name ?? item.category ?? item.id)}
                </span>
                <span className="mt-1 block text-xs text-text-muted">
                  Edit record
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
