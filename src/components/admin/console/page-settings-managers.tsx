"use client";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { useCallback, useEffect, useState } from "react";
import {
  BlockEditor,
  LoadingRows,
  api,
  pageContentTemplate,
  pageLabels,
  type RecordData,
} from "./shared";
import { Button } from "@/components/shared/ui/Button";

export function PagesManager({
  onSaved,
  canEdit = true,
}: {
  onSaved: (type: string, slug?: string) => Promise<void>;
  canEdit?: boolean;
}) {
  const [slug, setSlug] = useState("about-school");
  const [title, setTitle] = useState(pageLabels["about-school"]);
  const [blocks, setBlocks] = useState<RecordData[]>([]);
  const [portrait, setPortrait] = useState("");
  const [contentJson, setContentJson] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await api<{ items: RecordData[] }>("/api/admin/pages");
      const selected = result.items.find(
        (item) => item.id === slug || item.slug === slug,
      );
      if (selected) {
        setTitle(String(selected.title ?? pageLabels[slug] ?? ""));
        setBlocks(
          Array.isArray(selected.blocks)
            ? (selected.blocks as RecordData[])
            : [],
        );
        setPortrait(String(selected.portraitImagePublicId ?? ""));
        setContentJson(
          JSON.stringify(
            selected.content ?? pageContentTemplate(slug),
            null,
            2,
          ),
        );
      } else {
        setTitle(pageLabels[slug] ?? "");
        setBlocks([]);
        setPortrait("");
        setContentJson(JSON.stringify(pageContentTemplate(slug), null, 2));
      }
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Pages could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save() {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      let content: RecordData;
      try {
        const parsed: unknown = JSON.parse(contentJson || "{}");
        if (
          typeof parsed !== "object" ||
          parsed === null ||
          Array.isArray(parsed)
        ) {
          throw new Error("Page data must be a JSON object.");
        }
        content = parsed as RecordData;
      } catch (cause) {
        throw new Error(
          cause instanceof Error
            ? cause.message
            : "Page data must be valid JSON.",
        );
      }
      await api("/api/admin/pages", {
        method: "POST",
        body: JSON.stringify({
          id: slug,
          slug,
          title,
          blocks,
          content,
          portraitImagePublicId: portrait,
          status: "published",
        }),
      });
      await onSaved("page", slug);
      setNotice("Page content saved and revalidated.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Page could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[220px_1fr]">
        <FieldLabel className="text-sm font-semibold text-text-secondary">
          Choose page
          <Select
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            className="mt-2 w-full rounded-xl border border-border bg-white px-3 py-3 text-sm"
          >
            {Object.entries(pageLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </FieldLabel>
        <FieldLabel className="text-sm font-semibold text-text-secondary">
          Page title
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            readOnly={!canEdit}
            className="mt-2 w-full rounded-xl border border-border bg-white px-3 py-3 text-sm"
          />
        </FieldLabel>
      </div>
      {loading ? (
        <LoadingRows />
      ) : (
        <>
          <div>
            <h3 className="mb-3 font-semibold text-text-primary">
              Page content blocks
            </h3>
            {canEdit ? (
              <BlockEditor value={blocks} onChange={setBlocks} />
            ) : (
              <pre className="max-h-96 overflow-auto rounded-xl bg-background-secondary p-4 text-xs">
                {JSON.stringify(blocks, null, 2)}
              </pre>
            )}
          </div>
          {slug !== "about-school" &&
            slug !== "directors-desk" &&
            slug !== "general-instruction" &&
            slug !== "principal-desk" &&
            slug !== "special-features" && (
              <FieldLabel className="block text-sm font-semibold text-text-secondary">
                Structured page data (JSON)
                {canEdit ? (
                  <Textarea
                    value={contentJson}
                    onChange={(event) => setContentJson(event.target.value)}
                    rows={18}
                    spellCheck={false}
                    className="mt-2 w-full rounded-xl border border-border bg-brand-deep px-4 py-3 font-mono text-xs leading-6 text-white"
                    aria-describedby="page-json-help"
                  />
                ) : (
                  <pre className="mt-2 max-h-96 overflow-auto rounded-xl bg-background-secondary p-4 text-xs">
                    {contentJson}
                  </pre>
                )}
                <span
                  id="page-json-help"
                  className="mt-2 block text-xs font-normal text-text-muted"
                >
                  Edit the page specific sections here. Uniform and activity
                  image fields accept ImageKit file paths or URLs. Keep
                  unconfirmed details marked with double braces.
                </span>
              </FieldLabel>
            )}
          {(slug === "directors-desk" || slug === "principal-desk") && (
            <FieldLabel className="block text-sm font-semibold text-text-secondary">
              Portrait ImageKit file path
              <Input
                value={portrait}
                onChange={(event) => setPortrait(event.target.value)}
                readOnly={!canEdit}
                placeholder="sis-school/portrait"
                className="mt-2 w-full rounded-xl border border-border bg-white px-3 py-3 text-sm"
              />
            </FieldLabel>
          )}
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
          {canEdit && (
            <Button
              type="button"
              onClick={() => void save()}
              disabled={saving}
              className="disabled:opacity-70"
            >
              {saving ? "Saving..." : "Save page"}
            </Button>
          )}
        </>
      )}
    </section>
  );
}
