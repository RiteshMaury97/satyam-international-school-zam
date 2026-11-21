"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldLabel } from "@/components/shared/form/Field";
import { useCallback, useEffect, useState } from "react";
import { EmptyState, LoadingRows, api, type RecordData } from "./shared";
import { Button } from "@/components/shared/ui/Button";

export function JsonRecordManager({
  resource,
  title,
  fields,
  onSaved,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canPublish = true,
}: {
  resource: string;
  title: string;
  fields: string[];
  onSaved: (type: string) => Promise<void>;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canPublish?: boolean;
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
    setRecord({
      ...Object.fromEntries(
        fields.map((field) => [
          field,
          field === "photosJson"
            ? JSON.stringify(item.photos ?? [], null, 2)
            : (item[field] ?? ""),
        ]),
      ),
      status: item.status ?? (item.published === true ? "published" : "draft"),
      published: item.published === true,
    });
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
        status: canPublish ? "published" : String(record.status ?? "draft"),
        published: canPublish || record.published === true,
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
      {(canCreate || canEdit) && (
        <div className="space-y-4">
          {fields.map((field) => (
            <FieldLabel
              key={field}
              className="block text-sm font-semibold capitalize"
            >
              {field.replace(/([A-Z])/g, " $1")}
              {["description", "body", "photosJson", "value"].includes(
                field,
              ) ? (
                <Textarea
                  rows={4}
                  value={String(record[field] ?? "")}
                  disabled={id ? !canEdit : !canCreate}
                  onChange={(e) =>
                    setRecord((current) => ({
                      ...current,
                      [field]: e.target.value,
                    }))
                  }
                  className="mt-2 w-full rounded-xl border border-border p-3 font-normal"
                />
              ) : (
                <Input
                  type={
                    field === "order" || field === "bytes" ? "number" : "text"
                  }
                  value={String(record[field] ?? "")}
                  disabled={id ? !canEdit : !canCreate}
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
            </FieldLabel>
          ))}
          <ToastOnMessage message={error} variant="error" />
          <ToastOnMessage message={notice} variant="success" />
          <div className="flex gap-2">
            <Button
              type="button"
              onClick={() => void save()}
              disabled={saving || (id ? !canEdit : !canCreate)}
              className=""
            >
              {saving ? "Saving..." : id ? "Update record" : "Create record"}
            </Button>
            {id && canDelete && (
              <Button
                type="button"
                onClick={() => void remove()}
                disabled={saving}
                variant="outline"
                className="border-status-danger text-status-danger"
              >
                Delete
              </Button>
            )}
          </div>
        </div>
      )}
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
            {items.map((item) =>
              canEdit ? (
                <button
                  key={String(item.id)}
                  type="button"
                  onClick={() => choose(item)}
                  className="block w-full rounded-xl border border-border bg-white p-4 text-left hover:border-border-strong"
                >
                  <span className="block font-semibold">
                    {String(
                      item.title ?? item.name ?? item.category ?? item.id,
                    )}
                  </span>
                  <span className="mt-1 block text-xs text-text-muted">
                    Edit record
                  </span>
                </button>
              ) : (
                <div
                  key={String(item.id)}
                  className="block w-full rounded-xl border border-border bg-white p-4 text-left"
                >
                  <span className="block font-semibold">
                    {String(
                      item.title ?? item.name ?? item.category ?? item.id,
                    )}
                  </span>
                  <span className="mt-1 block text-xs text-text-muted">
                    View record
                  </span>
                </div>
              ),
            )}
          </div>
        )}
      </div>
    </div>
  );
}
