"use client";

import { useCallback, useEffect, useState } from "react";
import { EmptyState, LoadingRows, api, type RecordData } from "./shared";

export function NewsManager({
  onSaved,
}: {
  onSaved: (type: string) => Promise<void>;
}) {
  const [items, setItems] = useState<RecordData[]>([]);
  const [id, setId] = useState("");
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [published, setPublished] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await api<{ items: RecordData[] }>("/api/admin/news");
      setItems(result.items);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "News could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  function edit(item: RecordData) {
    setId(String(item.id));
    setTitle(String(item.title ?? ""));
    setSummary(String(item.summary ?? ""));
    setBody(String(item.body ?? ""));
    setPublished(item.published === true);
    setNotice("");
    setError("");
  }

  async function save() {
    if (!title.trim()) {
      setError("Enter a news title.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await api("/api/admin/news", {
        method: "POST",
        body: JSON.stringify({
          id,
          title,
          summary,
          body,
          published,
          status: published ? "published" : "draft",
        }),
      });
      await onSaved("news");
      setNotice("News item saved.");
      setId("");
      setTitle("");
      setSummary("");
      setBody("");
      setPublished(false);
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "News item could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
      <div className="space-y-4">
        <label className="block text-sm font-semibold">
          Title
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-2 w-full rounded-xl border border-border p-3 font-normal"
          />
        </label>
        <label className="block text-sm font-semibold">
          Summary
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="mt-2 w-full rounded-xl border border-border p-3 font-normal"
          />
        </label>
        <label className="block text-sm font-semibold">
          Article content
          <textarea
            rows={8}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="mt-2 w-full rounded-xl border border-border p-3 font-normal"
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={published}
            onChange={(e) => setPublished(e.target.checked)}
          />{" "}
          Publish this news item
        </label>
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
        <button
          type="button"
          disabled={saving}
          onClick={() => void save()}
          className="btn btn-primary"
        >
          {saving ? "Saving..." : id ? "Update news" : "Create news"}
        </button>
        {id && (
          <button
            type="button"
            onClick={() => {
              setId("");
              setTitle("");
              setSummary("");
              setBody("");
              setPublished(false);
            }}
            className="ml-2 text-sm text-text-secondary underline"
          >
            Cancel edit
          </button>
        )}
      </div>
      <div>
        <h3 className="mb-3 font-semibold">Existing news</h3>
        {loading ? (
          <LoadingRows />
        ) : items.length === 0 ? (
          <EmptyState
            title="No news items yet"
            description="Create a news item using the form."
          />
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <button
                key={String(item.id)}
                type="button"
                onClick={() => edit(item)}
                className="block w-full rounded-xl border border-border bg-white p-4 text-left hover:border-border-strong"
              >
                <span className="block font-semibold">
                  {String(item.title ?? "Untitled")}
                </span>
                <span className="mt-1 block text-xs text-text-muted">
                  {item.published === true ? "Published" : "Draft"} Ã‚Â· Edit
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
