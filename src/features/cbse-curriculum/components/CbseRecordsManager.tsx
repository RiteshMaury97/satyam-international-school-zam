"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/shared/ui/Button";
import { Dialog } from "@/components/shared/ui/Dialog";

type Item = Record<string, unknown> & { id: string };
type Master = Item & { name: string };
type FileRef = {
  url: string;
  fileId: string;
  filePath: string;
  fileName: string;
  size: number;
  mimeType: string;
};
const input =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm";

export function CbseRecordsManager({
  kind,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  canPublish = true,
}: {
  kind: "curriculum" | "syllabus";
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  canPublish?: boolean;
}) {
  const endpoint = `/api/admin/cbse-${kind}`;
  const [items, setItems] = useState<Item[]>([]);
  const [sessions, setSessions] = useState<Master[]>([]);
  const [groups, setGroups] = useState<Master[]>([]);
  const [classes, setClasses] = useState<Master[]>([]);
  const [subjects, setSubjects] = useState<Master[]>([]);
  const [draft, setDraft] = useState<Record<string, unknown>>({
    title: "",
    description: "",
    sessionId: "",
    streamId: null,
    resourceType: kind,
    source: "file",
    file: null,
    externalUrl: "",
    classGroupId: "",
    classId: "",
    subjectId: "",
    isActive: true,
    order: 0,
  });
  const [editing, setEditing] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [pendingDeleteId, setPendingDeleteId] = useState<string>();
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [r, ss, gg, cc, su] = await Promise.all([
        fetch(endpoint, { cache: "no-store" }),
        fetch("/api/admin/master-data?type=sessions", { cache: "no-store" }),
        fetch("/api/admin/master-data?type=classGroups", { cache: "no-store" }),
        fetch("/api/admin/master-data?type=classes", { cache: "no-store" }),
        fetch("/api/admin/master-data?type=subjects", { cache: "no-store" }),
      ]);
      const [rd, sd, gd, cd, sud] = await Promise.all([
        r.json(),
        ss.json(),
        gg.json(),
        cc.json(),
        su.json(),
      ]);
      if (![r, ss, gg, cc, su].every((x) => x.ok))
        throw new Error(
          rd.error ||
            sd.error ||
            gd.error ||
            cd.error ||
            sud.error ||
            "Could not load CBSE records and academic data.",
        );
      setItems(rd.items);
      setSessions(sd.items);
      setGroups(gd.items);
      setClasses(cd.items);
      setSubjects(sud.items);
      setDraft((d) => ({
        ...d,
        sessionId: String(
          d.sessionId ||
            sd.items.find((x: Master) => x.isCurrent)?.id ||
            sd.items[0]?.id ||
            "",
        ),
        classGroupId: String(d.classGroupId || gd.items[0]?.id || ""),
        classId: String(d.classId || cd.items[0]?.id || ""),
        subjectId: String(d.subjectId || sud.items[0]?.id || ""),
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load records.");
    } finally {
      setLoading(false);
    }
  }, [endpoint]);
  useEffect(() => {
    void load();
  }, [load]);

  function reset() {
    setEditing("");
    setDraft({
      title: "",
      description: "",
      sessionId: sessions.find((x) => x.isCurrent)?.id || sessions[0]?.id || "",
      streamId: null,
      resourceType: kind,
      source: "file",
      file: null,
      externalUrl: "",
      classGroupId: groups[0]?.id || "",
      classId: classes[0]?.id || "",
      subjectId: subjects[0]?.id || "",
      isActive: true,
      order: 0,
    });
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (editing ? !canEdit : !canCreate) return;
    const submitter = (e.nativeEvent as SubmitEvent)
      .submitter as HTMLButtonElement | null;
    const publishOnSave = submitter?.value === "publish" && canPublish;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const data = { ...draft };
      if (kind === "curriculum") {
        delete data.classId;
        delete data.subjectId;
      } else {
        delete data.classGroupId;
      }
      const response = await fetch(endpoint, {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          editing
            ? { action: "update", id: editing, data, publish: publishOnSave }
            : { action: publishOnSave ? "create-published" : "create", data },
        ),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not save the record.");
      setNotice(
        editing
          ? publishOnSave
            ? "Changes saved and published."
            : "Changes saved."
          : publishOnSave
            ? "Record added and published."
            : "Record added as a draft.",
      );
      reset();
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the record.");
    } finally {
      setSaving(false);
    }
  }
  async function action(id: string, actionName: string) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: actionName, id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Action failed.");
      setNotice("Record updated.");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Action failed.");
    }
  }
  async function upload(file: File) {
    setError("");
    const body = new FormData();
    body.append("folder", "sis-school/cbse-curriculum");
    body.append("file", file);
    try {
      const response = await fetch("/api/admin/imagekit/upload", {
        method: "POST",
        body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Upload failed.");
      setDraft((d) => ({
        ...d,
        file: {
          url: result.secure_url,
          fileId: result.file_id,
          filePath: result.public_id,
          fileName: result.original_filename,
          size: result.bytes,
          mimeType: result.mime_type,
        },
        externalUrl: "",
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    }
  }
  function edit(item: Item) {
    setEditing(item.id);
    setDraft(
      Object.fromEntries(
        Object.entries(item).filter(
          ([k]) =>
            k !== "id" && !["createdAt", "updatedAt", "createdBy"].includes(k),
        ),
      ),
    );
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function remove(id: string) {
    try {
      const response = await fetch(endpoint, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Delete failed.");
      setNotice("Record deleted.");
      setPendingDeleteId(undefined);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    }
  }
  const liveGroups = groups.filter((x) => x.isActive !== false),
    liveClasses = classes.filter((x) => x.isActive !== false),
    liveSubjects = subjects.filter((x) => x.isActive !== false),
    liveSessions = sessions.filter((x) => x.isActive !== false);

  return (
    <section className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#142456]">
          CBSE {kind === "curriculum" ? "Curriculum" : "Syllabus"}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Add and manage CBSE {kind} documents. Save a draft or publish a record
          immediately.
        </p>
      </header>
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      {notice && (
        <p
          role="status"
          className="rounded-lg bg-green-50 p-3 text-sm text-green-800"
        >
          {notice}
        </p>
      )}
      {(canCreate || (editing && canEdit)) && (
        <form
          onSubmit={save}
          className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2"
        >
          <label className="text-sm font-medium">
            Title
            <input
              required
              maxLength={240}
              className={input}
              value={String(draft.title || "")}
              onChange={(e) =>
                setDraft((d) => ({ ...d, title: e.target.value }))
              }
            />
          </label>
          <label className="text-sm font-medium">
            Academic session
            <select
              required
              className={input}
              value={String(draft.sessionId || "")}
              onChange={(e) =>
                setDraft((d) => ({ ...d, sessionId: e.target.value }))
              }
            >
              <option value="">Choose session</option>
              {liveSessions.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          {kind === "curriculum" ? (
            <label className="text-sm font-medium">
              Class group
              <select
                required
                className={input}
                value={String(draft.classGroupId || "")}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, classGroupId: e.target.value }))
                }
              >
                <option value="">Choose class group</option>
                {liveGroups.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <>
              <label className="text-sm font-medium">
                Class
                <select
                  required
                  className={input}
                  value={String(draft.classId || "")}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, classId: e.target.value }))
                  }
                >
                  <option value="">Choose class</option>
                  {liveClasses.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                      {x.section ? ` - ${x.section}` : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-medium">
                Subject
                <select
                  required
                  className={input}
                  value={String(draft.subjectId || "")}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, subjectId: e.target.value }))
                  }
                >
                  <option value="">Choose subject</option>
                  {liveSubjects.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}
          <label className="text-sm font-medium">
            Resource type
            <select
              className={input}
              value={String(draft.resourceType || kind)}
              onChange={(e) =>
                setDraft((d) => ({ ...d, resourceType: e.target.value }))
              }
            >
              {[
                ["curriculum", "Curriculum"],
                ["syllabus", "Syllabus"],
                ["course-structure", "Course structure"],
                ["scheme-of-assessment", "Scheme of assessment"],
                ["other", "Other"],
              ].map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            Description
            <textarea
              rows={3}
              maxLength={5000}
              className={input}
              value={String(draft.description || "")}
              onChange={(e) =>
                setDraft((d) => ({ ...d, description: e.target.value }))
              }
            />
          </label>
          <fieldset className="space-y-2 text-sm">
            <legend className="font-medium">Document source</legend>
            <div className="flex gap-4">
              <label>
                <input
                  type="radio"
                  checked={draft.source === "file"}
                  onChange={() =>
                    setDraft((d) => ({ ...d, source: "file", externalUrl: "" }))
                  }
                />{" "}
                Upload document
              </label>
              <label>
                <input
                  type="radio"
                  checked={draft.source === "link"}
                  onChange={() =>
                    setDraft((d) => ({ ...d, source: "link", file: null }))
                  }
                />{" "}
                HTTPS link
              </label>
            </div>
            {draft.source === "file" ? (
              <>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="block text-sm"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void upload(f);
                  }}
                />
                <p className="text-xs text-slate-500">
                  PDF, DOC, or DOCX up to 20 MB.{" "}
                  {draft.file
                    ? `Uploaded: ${(draft.file as FileRef).fileName}`
                    : ""}
                </p>
              </>
            ) : (
              <input
                type="url"
                required
                placeholder="https://..."
                className={input}
                value={String(draft.externalUrl || "")}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, externalUrl: e.target.value }))
                }
              />
            )}
          </fieldset>
          <div className="flex flex-wrap items-end gap-2">
            {(editing ? canEdit : canCreate) && (
              <button
                type="submit"
                value="draft"
                disabled={saving}
                className="rounded-lg bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving ? "Saving…" : editing ? "Save changes" : "Add draft"}
              </button>
            )}
            {editing && (
              <button
                type="button"
                onClick={reset}
                className="rounded-lg border px-4 py-2.5 text-sm"
              >
                Cancel edit
              </button>
            )}
            {canPublish && (editing ? canEdit : canCreate) && (
              <button
                type="submit"
                value="publish"
                disabled={saving}
                className="rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              >
                {saving
                  ? "Saving…"
                  : editing
                    ? "Save & publish"
                    : "Add & publish"}
              </button>
            )}
          </div>
        </form>
      )}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              {["Title", "Session", "Scope", "Type", "Status", "Actions"].map(
                (x) => (
                  <th key={x} className="px-4 py-3">
                    {x}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="p-5">
                  Loading records…
                </td>
              </tr>
            ) : items.length ? (
              items.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="px-4 py-3 font-medium">
                    {String(item.title)}
                  </td>
                  <td className="px-4 py-3">
                    {sessions.find((x) => x.id === item.sessionId)?.name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    {kind === "curriculum"
                      ? groups.find((x) => x.id === item.classGroupId)?.name
                      : `${classes.find((x) => x.id === item.classId)?.name || "Class"} · ${subjects.find((x) => x.id === item.subjectId)?.name || "Subject"}`}
                  </td>
                  <td className="px-4 py-3">
                    {String(item.resourceType || kind)}
                  </td>
                  <td className="px-4 py-3">
                    {item.isActive === false
                      ? "Inactive"
                      : item.isPublished === true
                        ? "Published"
                        : "Draft"}
                  </td>
                  <td className="space-x-2 px-4 py-3">
                    {canEdit && (
                      <button
                        className="text-blue-700"
                        onClick={() => edit(item)}
                      >
                        Edit
                      </button>
                    )}
                    {canPublish &&
                      (item.isPublished === true ? (
                        <button
                          className="text-amber-700"
                          onClick={() => void action(item.id, "unpublish")}
                        >
                          Unpublish
                        </button>
                      ) : (
                        <button
                          className="text-green-700"
                          onClick={() => void action(item.id, "publish")}
                        >
                          Publish
                        </button>
                      ))}
                    {canDelete && (
                      <button
                        className="text-red-700"
                        onClick={() => setPendingDeleteId(item.id)}
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="p-5 text-slate-500">
                  No records yet. Add a document above.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Dialog
        open={Boolean(pendingDeleteId)}
        onClose={() => setPendingDeleteId(undefined)}
        title="Delete CBSE record"
        size="sm"
      >
        <div className="space-y-4 p-5">
          <p>Delete this record? This action cannot be undone.</p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDeleteId(undefined)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => pendingDeleteId && void remove(pendingDeleteId)}
            >
              Delete
            </Button>
          </div>
        </div>
      </Dialog>
    </section>
  );
}
