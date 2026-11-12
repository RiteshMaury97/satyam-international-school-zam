"use client";

import { useCallback, useEffect, useState } from "react";
import { BlockEditor, LoadingRows, api, pageContentTemplate, pageLabels, type RecordData } from "./shared";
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
        <label className="text-sm font-semibold text-text-secondary">
          Choose page
          <select
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            className="mt-2 w-full rounded-xl border border-border bg-white px-3 py-3 text-sm"
          >
            {Object.entries(pageLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold text-text-secondary">
          Page title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            readOnly={!canEdit}
            className="mt-2 w-full rounded-xl border border-border bg-white px-3 py-3 text-sm"
          />
        </label>
      </div>
      {loading ? (
        <LoadingRows />
      ) : (
        <>
          <div>
            <h3 className="mb-3 font-semibold text-text-primary">
              Page content blocks
            </h3>
            {canEdit ? <BlockEditor value={blocks} onChange={setBlocks} /> : <pre className="max-h-96 overflow-auto rounded-xl bg-background-secondary p-4 text-xs">{JSON.stringify(blocks, null, 2)}</pre>}
          </div>
          {slug !== "about-school" &&
            slug !== "directors-desk" &&
            slug !== "general-instruction" &&
            slug !== "principal-desk" &&
            slug !== "special-features" && (
              <label className="block text-sm font-semibold text-text-secondary">
                Structured page data (JSON)
                {canEdit ? <textarea
                  value={contentJson}
                  onChange={(event) => setContentJson(event.target.value)}
                  rows={18}
                  spellCheck={false}
                  className="mt-2 w-full rounded-xl border border-border bg-brand-deep px-4 py-3 font-mono text-xs leading-6 text-white"
                  aria-describedby="page-json-help"
                /> : <pre className="mt-2 max-h-96 overflow-auto rounded-xl bg-background-secondary p-4 text-xs">{contentJson}</pre>}
                <span
                  id="page-json-help"
                  className="mt-2 block text-xs font-normal text-text-muted"
                >
                  Edit the page specific sections here. Uniform and activity
                  image fields accept ImageKit file paths or URLs. Keep unconfirmed
                  details marked with double braces.
                </span>
              </label>
            )}
          {(slug === "directors-desk" || slug === "principal-desk") && (
            <label className="block text-sm font-semibold text-text-secondary">
              Portrait ImageKit file path
              <input
                value={portrait}
                onChange={(event) => setPortrait(event.target.value)}
                readOnly={!canEdit}
                placeholder="sis-school/portrait"
                className="mt-2 w-full rounded-xl border border-border bg-white px-3 py-3 text-sm"
              />
            </label>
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
          {canEdit && <Button
            type="button"
            onClick={() => void save()}
            disabled={saving}
            className="disabled:opacity-70"
          >
            {saving ? "Saving..." : "Save page"}
          </Button>}
        </>
      )}
    </section>
  );
}

export function SettingsManager({
  onSaved,
  canManage = true,
}: {
  onSaved: (type: string) => Promise<void>;
  canManage?: boolean;
}) {
  const [fields, setFields] = useState({
    feeStructure: "",
    admissionOpen: false,
    heroTitle: "",
    heroDescription: "",
    contactPhonePrimary: "+91 91258 84343",
    contactPhoneSecondary: "+91 91258 84343",
    contactEmail: "sischoolzam@gmail.com",
    contactAddress:
      "Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232329, India",
    officeHours: "9:00 AM to 2:00 PM, Monday to Saturday",
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    void api<{ settings: RecordData }>("/api/admin/settings")
      .then(({ settings }) => {
        setFields((current) => ({
          ...current,
          ...Object.fromEntries(
            Object.keys(current).map((key) => [
              key,
              settings[key] ?? current[key as keyof typeof current],
            ]),
          ),
        }));
      })
      .catch((cause: unknown) =>
        setError(
          cause instanceof Error
            ? cause.message
            : "Settings could not be loaded.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await api("/api/admin/settings", {
        method: "POST",
        body: JSON.stringify(fields),
      });
      await onSaved("settings");
      setNotice("School settings saved.");
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Settings could not be saved.",
      );
    } finally {
      setSaving(false);
    }
  }

  function update<K extends keyof typeof fields>(
    key: K,
    value: (typeof fields)[K],
  ) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  if (loading) return <LoadingRows />;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <label className="text-sm font-semibold">
        Fee structure
        <textarea
          rows={4}
          value={fields.feeStructure}
          onChange={(event) => update("feeStructure", event.target.value)}
          readOnly={!canManage}
          placeholder="Enter approved fee information or leave blank until confirmed."
          className="mt-2 w-full rounded-xl border border-border p-3 font-normal"
        />
      </label>
      <label className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 text-sm font-semibold">
        <input
          type="checkbox"
          checked={fields.admissionOpen}
          disabled={!canManage}
          onChange={(event) => update("admissionOpen", event.target.checked)}
        />
        Admissions are currently open
      </label>
      <label className="text-sm font-semibold">
        Hero heading
        <input
          value={fields.heroTitle}
          onChange={(event) => update("heroTitle", event.target.value)}
          readOnly={!canManage}
          className="mt-2 w-full rounded-xl border border-border p-3 font-normal"
        />
      </label>
      <label className="text-sm font-semibold">
        Hero description
        <textarea
          rows={3}
          value={fields.heroDescription}
          onChange={(event) => update("heroDescription", event.target.value)}
          readOnly={!canManage}
          className="mt-2 w-full rounded-xl border border-border p-3 font-normal"
        />
      </label>
      {(
        [
          ["contactPhonePrimary", "Primary phone"],
          ["contactPhoneSecondary", "Secondary phone"],
          ["contactEmail", "Contact email"],
          ["contactAddress", "School address"],
          ["officeHours", "Office hours"],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className="text-sm font-semibold">
          {label}
          <input
            value={fields[key]}
            onChange={(event) => update(key, event.target.value)}
            readOnly={!canManage}
            className="mt-2 w-full rounded-xl border border-border p-3 font-normal"
          />
        </label>
      ))}
      {error && (
        <p role="alert" className="text-sm text-status-danger lg:col-span-2">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm text-status-success lg:col-span-2">
          {notice}
        </p>
      )}
      <div className="lg:col-span-2">
        {canManage && <Button
          type="button"
          onClick={() => void save()}
          disabled={saving}
          className="disabled:opacity-70"
        >
          {saving ? "Saving..." : "Save settings"}
        </Button>}
      </div>
    </div>
  );
}

