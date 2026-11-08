"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase-client";
import { CloudinaryUpload } from "@/components/admin/cloudinary-upload";

type Tab = "overview" | "submissions" | "content" | "settings" | "news" | "uploads" | "gallery" | "documents" | "staff" | "disclosure";
type RecordData = Record<string, unknown>;
type Submission = RecordData & {
  id: string;
  status: "new" | "contacted" | "closed";
  submissionType: string;
  createdAt: string;
};

type DashboardData = {
  counts: { admissions: number; enquiries: number; complaints: number };
  latest: Submission[];
};

const tabs: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "submissions", label: "Submissions" },
  { id: "content", label: "Pages" },
  { id: "settings", label: "Settings" },
  { id: "news", label: "News" },
  { id: "uploads", label: "Uploads" },
  { id: "gallery", label: "Gallery" },
  { id: "documents", label: "Documents" },
  { id: "staff", label: "Staff" },
  { id: "disclosure", label: "Disclosure" }
];

const pageLabels: Record<string, string> = {
  "about-school": "About School",
  "directors-desk": "Director’s desk",
  "general-instruction": "General Instruction",
  "principal-desk": "Principal Desk",
  "special-features": "Special Features",
  "admission-procedure": "Admission Procedure",
  "academic-system": "Academic System",
  "co-curricular-activities": "Co – Curricular Activities",
  "mode-of-admission": "Mode of Admission",
  "school-uniform": "School Uniform"
};

function pageContentTemplate(slug: string): RecordData {
  if (slug === "admission-procedure") return {
    admissionDates: "{{Dates to be confirmed by the school}}",
    eligibilityByClass: "{{Class wise eligibility to be confirmed by the school}}",
    steps: [{ title: "{{Admission step to be confirmed}}", description: "{{Details to be confirmed by the school}}" }],
    documents: ["{{Required documents to be confirmed by the school}}"]
  };
  if (slug === "mode-of-admission") return {
    eligibility: [{ title: "{{Eligibility to be confirmed}}", description: "{{Class wise criteria to be confirmed by the school}}" }],
    process: [{ title: "{{Admission process to be confirmed}}", description: "{{Process details to be confirmed by the school}}" }]
  };
  if (slug === "school-uniform") return {
    boys: { description: "{{Boys uniform details to be confirmed by the school}}", imagePublicId: "", imageAlt: "Boys school uniform" },
    girls: { description: "{{Girls uniform details to be confirmed by the school}}", imagePublicId: "", imageAlt: "Girls school uniform" }
  };
  if (slug === "co-curricular-activities") return {
    activities: [{ title: "{{Activity to be confirmed}}", description: "{{Activity details to be confirmed by the school}}", imagePublicId: "", imageAlt: "Activity image" }]
  };
  return {};
}

function displayName(record: RecordData): string {
  return String(record.parentName ?? record.name ?? record.childName ?? record.title ?? "Submission");
}

function displayContact(record: RecordData): string {
  return String(record.phone ?? record.email ?? "No contact details");
}

function formatDate(value: string): string {
  if (!value) return "Date unavailable";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString("en-IN");
}

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers }
  });
  const result = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(result.error || "The request could not be completed.");
  return result;
}

function StatusPill({ status }: { status: string }) {
  const style = status === "new" ? "bg-blue-50 text-blue-700" :
    status === "contacted" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}>{status}</span>;
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-lg text-slate-500">○</div>
      <h3 className="font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

function LoadingRows() {
  return (
    <div className="space-y-3" aria-label="Loading content">
      {[1, 2, 3, 4].map((item) => <div key={item} className="h-14 animate-pulse rounded-xl bg-slate-200" />)}
    </div>
  );
}

function SubmissionTable({ rows, onStatusChange }: {
  rows: Submission[];
  onStatusChange: (row: Submission, status: Submission["status"]) => Promise<void>;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[850px] border-collapse text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Submission</th>
            <th className="px-4 py-3">Contact</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Received</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Update status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={`${row.submissionType}-${row.id}`} className="align-top">
              <td className="px-4 py-4">
                <p className="font-semibold text-slate-900">{displayName(row)}</p>
                <p className="mt-1 max-w-[240px] truncate text-xs text-slate-500">{String(row.subject ?? row.message ?? "")}</p>
              </td>
              <td className="px-4 py-4 text-slate-600">{displayContact(row)}</td>
              <td className="px-4 py-4 text-slate-600">{row.submissionType.replace(/([A-Z])/g, " $1").replace(/Enquiries|Complaints/g, "").trim()}</td>
              <td className="px-4 py-4 text-slate-500">{formatDate(row.createdAt)}</td>
              <td className="px-4 py-4"><StatusPill status={row.status || "new"} /></td>
              <td className="px-4 py-4">
                <select aria-label={`Update status for ${displayName(row)}`} value={row.status || "new"}
                  onChange={(event) => void onStatusChange(row, event.target.value as Submission["status"])}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700">
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="closed">Closed</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <div className="p-6"><EmptyState title="No submissions found" description="Try changing your search or status filter. New website submissions will appear here." /></div>}
    </div>
  );
}

function BlockEditor({ value, onChange }: { value: RecordData[]; onChange: (value: RecordData[]) => void }) {
  function update(index: number, patch: RecordData) {
    onChange(value.map((block, itemIndex) => itemIndex === index ? { ...block, ...patch } : block));
  }
  function add(type: "heading" | "paragraph" | "richText" | "list") {
    const next: RecordData = type === "list" ? { type, items: [""] } : { type, text: "" };
    onChange([...value, next]);
  }
  return (
    <div className="space-y-4">
      {value.map((block, index) => (
        <div key={`${String(block.type)}-${index}`} className="rounded-xl border border-slate-200 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">{String(block.type)} block</span>
            <button type="button" onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
              className="text-xs font-semibold text-red-600 hover:underline">Remove</button>
          </div>
          {block.type === "list" ? (
            <textarea rows={4} value={Array.isArray(block.items) ? block.items.map(String).join("\n") : ""}
              onChange={(event) => update(index, { items: event.target.value.split("\n") })}
              placeholder="One list item per line"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#172B4D]" />
          ) : (
            <textarea rows={block.type === "heading" ? 2 : 5} value={String(block.text ?? "")}
              onChange={(event) => update(index, { text: event.target.value })}
              placeholder={block.type === "heading" ? "Section heading" : block.type === "richText" ? "Write rich text. Use **bold** or [link text](https://example.com)." : "Write paragraph content."}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#172B4D]" />
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => add("heading")} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold">Add heading</button>
        <button type="button" onClick={() => add("paragraph")} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold">Add paragraph</button>
        <button type="button" onClick={() => add("richText")} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold">Add rich text</button>
        <button type="button" onClick={() => add("list")} className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold">Add list</button>
      </div>
    </div>
  );
}

function PagesManager({ onSaved }: { onSaved: (type: string, slug?: string) => Promise<void> }) {
  const [pages, setPages] = useState<RecordData[]>([]);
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
      setPages(result.items);
      const selected = result.items.find((item) => item.id === slug || item.slug === slug);
      if (selected) {
        setTitle(String(selected.title ?? pageLabels[slug] ?? ""));
        setBlocks(Array.isArray(selected.blocks) ? selected.blocks as RecordData[] : []);
        setPortrait(String(selected.portraitImagePublicId ?? ""));
        setContentJson(JSON.stringify(selected.content ?? pageContentTemplate(slug), null, 2));
      } else {
        setTitle(pageLabels[slug] ?? "");
        setBlocks([]);
        setPortrait("");
        setContentJson(JSON.stringify(pageContentTemplate(slug), null, 2));
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Pages could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => { void load(); }, [load]);

  async function save() {
    setSaving(true); setError(""); setNotice("");
    try {
      let content: RecordData;
      try {
        const parsed: unknown = JSON.parse(contentJson || "{}");
        if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
          throw new Error("Page data must be a JSON object.");
        }
        content = parsed as RecordData;
      } catch (cause) {
        throw new Error(cause instanceof Error ? cause.message : "Page data must be valid JSON.");
      }
      await api("/api/admin/pages", {
        method: "POST",
        body: JSON.stringify({ id: slug, slug, title, blocks, content, portraitImagePublicId: portrait, status: "published" })
      });
      await onSaved("page", slug);
      setNotice("Page content saved and revalidated.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Page could not be saved.");
    } finally { setSaving(false); }
  }

  return (
    <section className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[220px_1fr]">
        <label className="text-sm font-semibold text-slate-700">Choose page
          <select value={slug} onChange={(event) => setSlug(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm">
            {Object.entries(pageLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-700">Page title
          <input value={title} onChange={(event) => setTitle(event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm" />
        </label>
      </div>
      {loading ? <LoadingRows /> : (
        <>
          <div>
            <h3 className="mb-3 font-semibold text-slate-900">Page content blocks</h3>
            <BlockEditor value={blocks} onChange={setBlocks} />
          </div>
          {slug !== "about-school" && slug !== "directors-desk" && slug !== "general-instruction" && slug !== "principal-desk" && slug !== "special-features" && (
            <label className="block text-sm font-semibold text-slate-700">Structured page data (JSON)
              <textarea value={contentJson} onChange={(event) => setContentJson(event.target.value)} rows={18} spellCheck={false}
                className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-950 px-4 py-3 font-mono text-xs leading-6 text-slate-100"
                aria-describedby="page-json-help" />
              <span id="page-json-help" className="mt-2 block text-xs font-normal text-slate-500">Edit the page specific sections here. Uniform and activity image fields accept Cloudinary public IDs. Keep unconfirmed details marked with double braces.</span>
            </label>
          )}
          {(slug === "directors-desk" || slug === "principal-desk") && (
            <label className="block text-sm font-semibold text-slate-700">Portrait Cloudinary public ID
              <input value={portrait} onChange={(event) => setPortrait(event.target.value)} placeholder="sis-school/portrait"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm" />
            </label>
          )}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
          <button type="button" onClick={() => void save()} disabled={saving}
            className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] bg-[#172B4D] text-white disabled:opacity-50">{saving ? "Saving…" : "Save page"}</button>
        </>
      )}
    </section>
  );
}

function SettingsManager({ onSaved }: { onSaved: (type: string) => Promise<void> }) {
  const [fields, setFields] = useState({
    feeStructure: "",
    admissionOpen: false,
    heroTitle: "",
    heroDescription: "",
    contactPhonePrimary: "+91 9336950476",
    contactPhoneSecondary: "+91 8737000309",
    contactEmail: "satyam6227@gmail.com",
    contactAddress: "Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232326, India",
    officeHours: "9:00 AM to 4:00 PM, Monday to Saturday"
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    void api<{ settings: RecordData }>("/api/admin/settings").then(({ settings }) => {
      setFields((current) => ({
        ...current,
        ...Object.fromEntries(Object.keys(current).map((key) => [key, settings[key] ?? current[key as keyof typeof current]]))
      }));
    }).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Settings could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    setSaving(true); setError(""); setNotice("");
    try {
      await api("/api/admin/settings", { method: "POST", body: JSON.stringify(fields) });
      await onSaved("settings");
      setNotice("School settings saved.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Settings could not be saved.");
    } finally { setSaving(false); }
  }

  function update<K extends keyof typeof fields>(key: K, value: (typeof fields)[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  if (loading) return <LoadingRows />;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <label className="text-sm font-semibold">Fee structure
        <textarea rows={4} value={fields.feeStructure} onChange={(event) => update("feeStructure", event.target.value)}
          placeholder="Enter approved fee information or leave blank until confirmed."
          className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" />
      </label>
      <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm font-semibold">
        <input type="checkbox" checked={fields.admissionOpen} onChange={(event) => update("admissionOpen", event.target.checked)} />
        Admissions are currently open
      </label>
      <label className="text-sm font-semibold">Hero heading
        <input value={fields.heroTitle} onChange={(event) => update("heroTitle", event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" />
      </label>
      <label className="text-sm font-semibold">Hero description
        <textarea rows={3} value={fields.heroDescription} onChange={(event) => update("heroDescription", event.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" />
      </label>
      {([
        ["contactPhonePrimary", "Primary phone"],
        ["contactPhoneSecondary", "Secondary phone"],
        ["contactEmail", "Contact email"],
        ["contactAddress", "School address"],
        ["officeHours", "Office hours"]
      ] as const).map(([key, label]) => (
        <label key={key} className="text-sm font-semibold">{label}
          <input value={fields[key]} onChange={(event) => update(key, event.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" />
        </label>
      ))}
      {error && <p role="alert" className="text-sm text-red-700 lg:col-span-2">{error}</p>}
      {notice && <p role="status" className="text-sm text-emerald-700 lg:col-span-2">{notice}</p>}
      <div className="lg:col-span-2"><button type="button" onClick={() => void save()} disabled={saving}
        className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] bg-[#172B4D] text-white disabled:opacity-50">{saving ? "Saving…" : "Save settings"}</button></div>
    </div>
  );
}

function NewsManager({ onSaved }: { onSaved: (type: string) => Promise<void> }) {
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
    } catch (cause) { setError(cause instanceof Error ? cause.message : "News could not be loaded."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);

  function edit(item: RecordData) {
    setId(String(item.id)); setTitle(String(item.title ?? ""));
    setSummary(String(item.summary ?? "")); setBody(String(item.body ?? ""));
    setPublished(item.published === true);
    setNotice(""); setError("");
  }

  async function save() {
    if (!title.trim()) { setError("Enter a news title."); return; }
    setSaving(true); setError(""); setNotice("");
    try {
      await api("/api/admin/news", {
        method: "POST",
        body: JSON.stringify({ id, title, summary, body, published, status: published ? "published" : "draft" })
      });
      await onSaved("news");
      setNotice("News item saved.");
      setId(""); setTitle(""); setSummary(""); setBody(""); setPublished(false);
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "News item could not be saved."); }
    finally { setSaving(false); }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
      <div className="space-y-4">
        <label className="block text-sm font-semibold">Title<input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" /></label>
        <label className="block text-sm font-semibold">Summary<textarea rows={2} value={summary} onChange={(e) => setSummary(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" /></label>
        <label className="block text-sm font-semibold">Article content<textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" /></label>
        <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} /> Publish this news item</label>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
        <button type="button" disabled={saving} onClick={() => void save()} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] bg-[#172B4D] text-white">{saving ? "Saving…" : id ? "Update news" : "Create news"}</button>
        {id && <button type="button" onClick={() => { setId(""); setTitle(""); setSummary(""); setBody(""); setPublished(false); }} className="ml-2 text-sm text-slate-600 underline">Cancel edit</button>}
      </div>
      <div>
        <h3 className="mb-3 font-semibold">Existing news</h3>
        {loading ? <LoadingRows /> : items.length === 0 ? <EmptyState title="No news items yet" description="Create a news item using the form." /> : (
          <div className="space-y-2">{items.map((item) => (
            <button key={String(item.id)} type="button" onClick={() => edit(item)}
              className="block w-full rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-slate-400">
              <span className="block font-semibold">{String(item.title ?? "Untitled")}</span>
              <span className="mt-1 block text-xs text-slate-500">{item.published === true ? "Published" : "Draft"} · Edit</span>
            </button>
          ))}</div>
        )}
      </div>
    </div>
  );
}

function JsonRecordManager({ resource, title, fields, onSaved }: {
  resource: string; title: string; fields: string[]; onSaved: (type: string) => Promise<void>;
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
    try { const result = await api<{ items: RecordData[] }>(`/api/admin/${resource}`); setItems(result.items); }
    catch (cause) { setError(cause instanceof Error ? cause.message : `${title} could not be loaded.`); }
    finally { setLoading(false); }
  }, [resource, title]);
  useEffect(() => { void load(); }, [load]);

  function choose(item: RecordData) {
    setId(String(item.id));
    setRecord(Object.fromEntries(fields.map((field) => [
      field,
      field === "photosJson" ? JSON.stringify(item.photos ?? [], null, 2) : item[field] ?? ""
    ])));
    setNotice(""); setError("");
  }

  async function save() {
    setSaving(true); setError(""); setNotice("");
    try {
      const values: RecordData = { ...record, id, status: "published", published: true };
      await api(`/api/admin/${resource}`, { method: "POST", body: JSON.stringify(values) });
      await onSaved(resource === "galleryAlbums" || resource === "galleryPhotos" || resource === "gallery" ? "gallery" : resource);
      setNotice(`${title} record saved.`);
      setId(""); setRecord({});
      await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The record could not be saved."); }
    finally { setSaving(false); }
  }

  async function remove() {
    if (!id) return;
    setSaving(true); setError("");
    try {
      await api(`/api/admin/${resource}?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      setId(""); setRecord({}); await load();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "The record could not be deleted."); }
    finally { setSaving(false); }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(280px,0.8fr)]">
      <div className="space-y-4">
        {resource === "staff" && (
          <CloudinaryUpload folder="sis-school/staff" accept="image/*" onUploaded={(asset) => setRecord((current) => ({
            ...current,
            photoUrl: asset.secure_url,
            photoPublicId: asset.public_id,
            photoAlt: current.photoAlt || `Photo of ${String(current.name || "staff member")}`
          }))} />
        )}
        {resource === "documents" && (
          <CloudinaryUpload folder="sis-school/documents" accept="application/pdf,.pdf" onUploaded={(asset) => setRecord((current) => ({
            ...current,
            secure_url: asset.secure_url,
            public_id: asset.public_id,
            fileName: asset.original_filename
              ? (asset.original_filename.toLowerCase().endsWith(".pdf") ? asset.original_filename : `${asset.original_filename}.pdf`)
              : current.fileName ?? "",
            bytes: asset.bytes ?? 0
          }))} />
        )}
        {fields.map((field) => (
          <label key={field} className="block text-sm font-semibold capitalize">{field.replace(/([A-Z])/g, " $1")}
            {["description", "body", "photosJson", "value"].includes(field) ? (
              <textarea rows={4} value={String(record[field] ?? "")} onChange={(e) => setRecord((current) => ({ ...current, [field]: e.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" />
            ) : (
              <input type={field === "order" || field === "bytes" ? "number" : "text"} value={String(record[field] ?? "")}
                onChange={(e) => setRecord((current) => ({ ...current, [field]: field === "order" || field === "bytes" ? Number(e.target.value) : e.target.value }))}
                className="mt-2 w-full rounded-xl border border-slate-200 p-3 font-normal" />
            )}
          </label>
        ))}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
        <div className="flex gap-2">
          <button type="button" onClick={() => void save()} disabled={saving} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] bg-[#172B4D] text-white">{saving ? "Saving…" : id ? "Update record" : "Create record"}</button>
          {id && <button type="button" onClick={() => void remove()} disabled={saving} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] bg-red-50 text-red-700">Delete</button>}
        </div>
      </div>
      <div>
        <h3 className="mb-3 font-semibold">Existing {title.toLowerCase()}</h3>
        {loading ? <LoadingRows /> : items.length === 0 ? <EmptyState title={`No ${title.toLowerCase()} yet`} description="Create your first record using the form." /> : (
          <div className="space-y-2">{items.map((item) => (
            <button key={String(item.id)} type="button" onClick={() => choose(item)}
              className="block w-full rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-slate-400">
              <span className="block font-semibold">{String(item.title ?? item.name ?? item.category ?? item.id)}</span>
              <span className="mt-1 block text-xs text-slate-500">Edit record</span>
            </button>
          ))}</div>
        )}
      </div>
    </div>
  );
}

export function AdminConsole() {
  const [tab, setTab] = useState<Tab>("overview");
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [adminEmail, setAdminEmail] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const result = await api<DashboardData>("/api/admin/dashboard");
      setDashboard(result);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Dashboard could not be loaded."); }
    finally { setLoading(false); }
  }, []);

  const loadSubmissions = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const query = new URLSearchParams({ search, status });
      const result = await api<{ submissions: Submission[] }>(`/api/admin/submissions?${query.toString()}`);
      setSubmissions(result.submissions);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Submissions could not be loaded."); }
    finally { setLoading(false); }
  }, [search, status]);

  useEffect(() => {
    void api<{ admin: { email?: string } }>("/api/admin/me").then((result) => setAdminEmail(result.admin.email || "School administrator"))
      .catch(() => setAdminEmail("School administrator"));
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (tab === "submissions") void loadSubmissions();
  }, [tab, loadSubmissions]);

  async function revalidate(type: string, slug?: string) {
    await api("/api/revalidate", { method: "POST", body: JSON.stringify({ type, slug }) });
  }

  async function updateStatus(row: Submission, nextStatus: Submission["status"]) {
    setError("");
    try {
      await api("/api/admin/submission-status", {
        method: "POST",
        body: JSON.stringify({ id: row.id, collection: row.submissionType, status: nextStatus })
      });
      await loadSubmissions();
      await loadDashboard();
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Status could not be updated."); }
  }

  const filteredForExport = useMemo(() => submissions, [submissions]);

  function exportCsv() {
    const columns = ["id", "submissionType", "status", "createdAt", "parentName", "name", "childName", "phone", "email", "subject", "category", "message"];
    const escape = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const lines = [columns.map(escape).join(","), ...filteredForExport.map((row) => columns.map((column) => escape(row[column])).join(","))];
    const blob = new Blob([`\uFEFF${lines.join("\r\n")}`], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "school-submissions.csv"; anchor.click();
    URL.revokeObjectURL(url);
  }

  async function logout() {
    await fetch("/api/admin/session", { method: "DELETE" });
    await signOut(getFirebaseAuth()).catch(() => undefined);
    window.location.assign("/admin/login");
  }

  const countCards = dashboard ? [
    ["New admission enquiries", dashboard.counts.admissions],
    ["New general enquiries", dashboard.counts.enquiries],
    ["New complaints", dashboard.counts.complaints]
  ] as const : [];

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm font-normal leading-5 text-[#172B4D]">Satyam International School</p>
            <p className="text-lg font-semibold text-slate-900">School administration</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 sm:block">{adminEmail}</span>
            <button type="button" onClick={() => void logout()} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50">Sign out</button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        <nav aria-label="Admin sections" className="mb-6 flex gap-2 overflow-x-auto pb-2">
          {tabs.map((item) => (
            <button key={item.id} type="button" onClick={() => { setTab(item.id); setError(""); }}
              className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${tab === item.id ? "bg-[#172B4D] text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}>
              {item.label}
            </button>
          ))}
        </nav>

        <main id="main-content">
          <div className="mb-6">
            <h1 className="text-3xl font-semibold leading-9">{tabs.find((item) => item.id === tab)?.label}</h1>
            <p className="text-sm font-normal leading-5 mt-2 text-slate-500">Manage school enquiries, website content and published information.</p>
          </div>

          {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

          {tab === "overview" && (
            <section className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                {loading && !dashboard ? [1, 2, 3].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-slate-200" />) :
                  countCards.map(([label, count]) => (
                    <div key={label} className="rounded-2xl border border-slate-200 bg-white p-6">
                      <p className="text-sm text-slate-500">{label}</p>
                      <p className="mt-3 text-4xl font-semibold tracking-tight">{count}</p>
                    </div>
                  ))}
              </div>
              <div>
                <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Latest 10 submissions</h2>
                  <button type="button" onClick={() => setTab("submissions")} className="text-sm font-semibold text-[#172B4D] underline">View all submissions</button>
                </div>
                {loading && !dashboard ? <LoadingRows /> : dashboard?.latest.length ? (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                    <table className="w-full min-w-[650px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Received</th><th className="px-4 py-3">Status</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">{dashboard.latest.map((row) => (
                        <tr key={`${row.submissionType}-${row.id}`}><td className="px-4 py-4 font-semibold">{displayName(row)}</td><td className="px-4 py-4">{displayContact(row)}</td><td className="px-4 py-4 text-slate-500">{row.submissionType}</td><td className="px-4 py-4 text-slate-500">{formatDate(row.createdAt)}</td><td className="px-4 py-4"><StatusPill status={row.status || "new"} /></td></tr>
                      ))}</tbody>
                    </table>
                  </div>
                ) : <EmptyState title="No submissions yet" description="New admission enquiries, general enquiries and complaints will appear here." />}
              </div>
            </section>
          )}

          {tab === "submissions" && (
            <section className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, phone, email or message"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm" />
                <select value={status} onChange={(event) => setStatus(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
                  <option value="all">All statuses</option><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option>
                </select>
                <button type="button" onClick={() => void loadSubmissions()} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] bg-white text-slate-700 ring-1 ring-slate-200">Search</button>
                <button type="button" onClick={exportCsv} disabled={!submissions.length} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] bg-[#172B4D] text-white disabled:opacity-50">Export CSV</button>
              </div>
              {loading ? <LoadingRows /> : <SubmissionTable rows={submissions} onStatusChange={updateStatus} />}
            </section>
          )}

          {tab === "content" && <PagesManager onSaved={revalidate} />}
          {tab === "settings" && <SettingsManager onSaved={revalidate} />}
          {tab === "news" && <NewsManager onSaved={revalidate} />}
          {tab === "uploads" && (
            <div className="grid gap-4 lg:grid-cols-2">
              <CloudinaryUpload folder="sis-school/images" />
              <CloudinaryUpload folder="sis-school/documents" />
              <p className="text-sm font-normal leading-5 text-slate-500 lg:col-span-2">Uploads are signed on the server. The resulting secure URL and public ID are saved to the mediaAssets collection.</p>
            </div>
          )}
          {tab === "gallery" && (
            <div className="space-y-8">
              <section>
                <h2 className="mb-2 font-semibold">Gallery albums and photos</h2>
                <p className="mb-4 text-sm text-slate-500">Each document in the gallery collection represents one album. Add photos as a JSON array. Every photo needs a title and a Cloudinary public_id or secure_url.</p>
                <JsonRecordManager resource="gallery" title="Gallery album" fields={["title", "date", "coverTitle", "coverPublicId", "coverUrl", "photosJson"]} onSaved={revalidate} />
                <p className="mt-3 text-xs text-slate-500">{"Example photos JSON: [{\"title\":\"Annual day\",\"public_id\":\"sis-school/gallery/annual-day\"}]"}</p>
              </section>
            </div>
          )}
          {tab === "documents" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
                  <h2 className="mb-2 font-semibold text-slate-900">Document categories</h2>
                  <p className="mb-2">Use one of these exact category values so the PDF appears on the correct page:</p>
                  <ul className="list-inside list-disc space-y-1">
                    <li><code>class-time-table</code></li><li><code>model-paper</code></li>
                    <li><code>annual-exam-time-table</code></li><li><code>half-yearly-time-table</code></li>
                    <li><code>sis-syllabus</code></li><li><code>cbse-curriculum</code></li>
                  </ul>
                  <p className="mt-3">For syllabus documents, enter the academic year such as <code>2025-26</code>. Set a numeric order to control display order. Use class values such as <code>Class 5</code>, <code>9</code> or <code>10</code>.</p>
              </div>
              <JsonRecordManager resource="documents" title="Document" fields={["category", "title", "class", "academicYear", "disclosureSection", "secure_url", "public_id", "fileName", "bytes", "order"]} onSaved={revalidate} />
            </div>
          )}
          {tab === "staff" && <JsonRecordManager resource="staff" title="Staff member" fields={["name", "role", "department", "qualification", "experience", "photoAlt", "photoUrl", "photoPublicId", "order"]} onSaved={revalidate} />}
          {tab === "disclosure" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                <h2 className="mb-2 font-semibold text-slate-900">Disclosure section keys</h2>
                <p>Use one of these exact section values: <code>general-information</code>, <code>documents-and-information</code>, <code>results-and-academics</code>, <code>staff-teaching</code>, <code>school-infrastructure</code>.</p>
                <p className="mt-2">Enter a stable field key such as <code>principal</code>, <code>affiliation-number</code>, <code>board-results</code>, or <code>campus-area</code>. Set a numeric order to control the row position. Records are published when saved.</p>
              </div>
              <JsonRecordManager resource="disclosure" title="Disclosure item" fields={["section", "key", "label", "value", "order"]} onSaved={revalidate} />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
