"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { SocialPost } from "@/lib/social/types";
import { FileUpload } from "@/components/shared/form/FileUpload";
export function SocialPostsAdmin({
  permissions,
  embedded = false,
}: {
  permissions: string[];
  embedded?: boolean;
}) {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [editingId, setEditingId] = useState<string>();
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("");
  const [postedAt, setPostedAt] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [status, setStatus] = useState<SocialPost["status"]>("draft");
  const [thumbnail, setThumbnail] = useState<SocialPost["thumbnail"]>();
  const [error, setError] = useState("");
  async function load() {
    const r = await fetch("/api/admin/social-posts");
    if (r.ok) setPosts(((await r.json()) as { posts: SocialPost[] }).posts);
  }
  useEffect(() => {
    void load();
  }, []);
  async function save() {
    setError("");
    try {
      const r = await fetch("/api/admin/social-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          id: editingId,
          title,
          caption,
          status,
          thumbnail,
          tags: [],
          isPinned,
          category,
          postedAt,
        }),
      });
      const data = (await r.json()) as { error?: string };
      if (!r.ok) throw new Error(data.error);
      setUrl("");
      setTitle("");
      setCaption("");
      setEditingId(undefined);
      setCategory("");
      setPostedAt("");
      setIsPinned(false);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
    }
  }
  async function resolve() {
    const r = await fetch("/api/admin/social-posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resolve", url }),
    });
    const d = (await r.json()) as { error?: string };
    if (!r.ok) setError(d.error || "Could not resolve link.");
    else if (!title) setTitle("Social post");
  }
  const can = (key: string) => permissions.includes(key);
  return (
    <div className={embedded ? "" : "min-h-screen bg-slate-50 p-5 md:p-10"}>
      <div className="mx-auto max-w-6xl">
        {!embedded && (
          <>
            <Link href="/admin" className="text-sm text-orange-700">
              ← Admin console
            </Link>
            <h1 className="mt-4 text-3xl font-bold text-slate-900">
              Social Posts
            </h1>
            <p className="mt-1 text-slate-600">
              Manage the posts shown on the public Social Wall.
            </p>
          </>
        )}
        <section className="mt-8 rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Add a social post</h2>
          <label className="mt-4 block text-sm font-medium">
            Paste post link
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onPaste={() => setTimeout(() => void resolve(), 0)}
              className="mt-1 w-full rounded-lg border p-3"
              type="url"
            />
          </label>
          <button
            onClick={() => void resolve()}
            className="mt-2 rounded-lg border px-3 py-2 text-sm"
          >
            Resolve link
          </button>
          <label className="mt-4 block text-sm font-medium">
            Title
            <input
              value={title}
              maxLength={180}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border p-3"
            />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Caption
            <textarea
              value={caption}
              maxLength={2000}
              onChange={(e) => setCaption(e.target.value)}
              className="mt-1 w-full rounded-lg border p-3"
              rows={3}
            />
          </label>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Category
              <input
                value={category}
                maxLength={60}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border p-3"
              />
            </label>
            <label className="text-sm font-medium">
              Posted on
              <input
                type="date"
                value={postedAt}
                onChange={(e) => setPostedAt(e.target.value)}
                className="mt-1 w-full rounded-lg border p-3"
              />
            </label>
          </div>
          <label className="mt-4 inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isPinned}
              onChange={(e) => setIsPinned(e.target.checked)}
            />
            Pin this post
          </label>
          <div className="mt-4 max-w-sm">
            <label className="mb-3 block text-sm font-medium">
              Remote thumbnail HTTPS URL
              <input
                type="url"
                value={thumbnail?.url || ""}
                onChange={(e) =>
                  setThumbnail(
                    e.target.value ? { url: e.target.value } : undefined,
                  )
                }
                className="mt-1 w-full rounded-lg border p-2"
              />
            </label>
            <span className="text-sm font-medium">
              Or upload a thumbnail (ImageKit, 5 MB max)
            </span>
            <FileUpload
              folder="social-posts"
              accept="image/*"
              maxBytes={5 * 1024 * 1024}
              compact
              onUploaded={(asset) =>
                setThumbnail({
                  url: asset.secure_url,
                  fileId: asset.file_id,
                  filePath: asset.public_id,
                })
              }
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value as SocialPost["status"])
              }
              className="rounded-lg border p-2"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
            <button
              disabled={
                !can(
                  status === "published"
                    ? "socialPosts.publish"
                    : editingId
                      ? "socialPosts.edit"
                      : "socialPosts.create",
                )
              }
              onClick={() => void save()}
              className="rounded-lg bg-orange-600 px-5 py-2 font-semibold text-white disabled:opacity-50"
            >
              Save post
            </button>
            {error && (
              <p role="alert" className="text-sm text-red-700">
                {error}
              </p>
            )}
          </div>
        </section>
        <section className="mt-8 overflow-hidden rounded-2xl border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100">
              <tr>
                {["Post", "Platform", "Status", "Pinned", "Actions"].map(
                  (x) => (
                    <th key={x} className="px-4 py-3">
                      {x}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y">
              {posts.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium">{p.title}</td>
                  <td className="px-4 py-3 capitalize">{p.platform}</td>
                  <td className="px-4 py-3">{p.status}</td>
                  <td className="px-4 py-3">{p.isPinned ? "Yes" : "No"}</td>
                  <td className="px-4 py-3">
                    <button
                      className="mr-3 text-orange-700"
                      disabled={!can("socialPosts.edit")}
                      onClick={() => {
                        setEditingId(p.id);
                        setUrl(p.url);
                        setTitle(p.title);
                        setCaption(p.caption || "");
                        setStatus(
                          p.status === "published" ? "published" : "draft",
                        );
                        setThumbnail(p.thumbnail);
                        setCategory(p.category || "");
                        setPostedAt(p.postedAt || "");
                        setIsPinned(p.isPinned);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="text-red-700"
                      disabled={!can("socialPosts.delete")}
                      onClick={async () => {
                        await fetch(
                          `/api/admin/social-posts?id=${encodeURIComponent(p.id)}`,
                          { method: "DELETE" },
                        );
                        await load();
                      }}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
