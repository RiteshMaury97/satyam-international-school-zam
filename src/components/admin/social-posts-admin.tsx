"use client";

import { Select } from "@/components/shared/ui/Select";
import { Checkbox } from "@/components/shared/ui/Checkbox";
import { FieldLabel } from "@/components/shared/form/Field";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/ui/DataTable/Table";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { SocialPost } from "@/lib/social/types";
import { FileUpload } from "@/components/shared/form/FileUpload";
import {
  ArrowSquareOut,
  CalendarCheck,
  ChartBar,
  CheckCircle,
  Eye,
  FileText,
  Image,
  LinkSimple,
  MagnifyingGlass,
  Megaphone,
  PencilSimple,
  Plus,
  ShareNetwork,
  Stack,
  Trash,
} from "@phosphor-icons/react/dist/ssr";

type View =
  | "create"
  | "all"
  | "scheduled"
  | "published"
  | "drafts"
  | "platforms"
  | "analytics";
const input =
  "min-h-10 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#10234f] placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100";
const iconButton =
  "inline-flex size-9 items-center justify-center rounded-xl border border-orange-300 bg-white text-orange-700 transition hover:bg-orange-50 disabled:opacity-40";
const dateLabel = (date?: string) =>
  date
    ? new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";
const platformLabel = (platform: SocialPost["platform"]) =>
  platform === "x" ? "X" : platform[0].toUpperCase() + platform.slice(1);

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
  const [saving, setSaving] = useState(false);
  const [view, setView] = useState<View>("create");
  const [query, setQuery] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  async function load() {
    try {
      const response = await fetch("/api/admin/social-posts", {
        cache: "no-store",
      });
      const data = (await response.json()) as {
        posts?: SocialPost[];
        error?: string;
      };
      if (!response.ok)
        throw new Error(data.error || "Social posts could not be loaded.");
      setPosts(data.posts || []);
      setError("");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Social posts could not be loaded.",
      );
    }
  }
  useEffect(() => {
    void load();
  }, []);
  const can = (permission: string) => permissions.includes(permission);
  const published = posts.filter((post) => post.status === "published").length;
  const drafts = posts.filter((post) => post.status === "draft").length;
  const scheduled = posts.filter(
    (post) =>
      post.publishAt &&
      new Date(post.publishAt) > new Date() &&
      post.status !== "archived",
  ).length;
  const filtered = useMemo(
    () =>
      posts.filter((post) => {
        const matchesQuery =
          !query ||
          `${post.title} ${post.caption || ""}`
            .toLowerCase()
            .includes(query.toLowerCase());
        const matchesPlatform =
          platformFilter === "all" || post.platform === platformFilter;
        const matchesStatus =
          statusFilter === "all" || post.status === statusFilter;
        const matchesView =
          view === "scheduled"
            ? Boolean(post.publishAt && new Date(post.publishAt) > new Date())
            : view === "published"
              ? post.status === "published"
              : view === "drafts"
                ? post.status === "draft"
                : view === "platforms"
                  ? post.platform !== "other"
                  : true;
        return matchesQuery && matchesPlatform && matchesStatus && matchesView;
      }),
    [posts, query, platformFilter, statusFilter, view],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visiblePosts = filtered.slice((page - 1) * pageSize, page * pageSize);

  function resetForm() {
    setUrl("");
    setTitle("");
    setCaption("");
    setEditingId(undefined);
    setCategory("");
    setPostedAt("");
    setIsPinned(false);
    setStatus("draft");
    setThumbnail(undefined);
    setError("");
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/admin/social-posts", {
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
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to save post.");
      resetForm();
      await load();
      setView("all");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save post.");
    } finally {
      setSaving(false);
    }
  }
  async function resolve() {
    setError("");
    try {
      const response = await fetch("/api/admin/social-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "resolve", url }),
      });
      const data = (await response.json()) as {
        error?: string;
        title?: string;
        thumbnail?: { url: string };
      };
      if (!response.ok)
        throw new Error(data.error || "Could not resolve link.");
      if (data.title && !title) setTitle(data.title);
      if (data.thumbnail?.url && !thumbnail) setThumbnail(data.thumbnail);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Could not resolve link.",
      );
    }
  }
  async function remove(post: SocialPost) {
    // eslint-disable-next-line no-alert
    if (!window.confirm(`Delete “${post.title}”?`)) return;
    const response = await fetch(
      `/api/admin/social-posts?id=${encodeURIComponent(post.id)}`,
      { method: "DELETE" },
    );
    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error || "Could not delete post.");
      return;
    }
    await load();
  }
  function edit(post: SocialPost) {
    setEditingId(post.id);
    setUrl(post.url);
    setTitle(post.title);
    setCaption(post.caption || "");
    setStatus(post.status);
    setThumbnail(post.thumbnail);
    setCategory(post.category || "");
    setPostedAt(post.postedAt || "");
    setIsPinned(post.isPinned);
    setView("create");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const navigation: { id: View; label: string; icon: typeof PencilSimple }[] = [
    { id: "create", label: "Create Post", icon: PencilSimple },
    { id: "all", label: "All Posts", icon: Stack },
    { id: "scheduled", label: "Scheduled Posts", icon: CalendarCheck },
    { id: "published", label: "Published Posts", icon: CheckCircle },
    { id: "drafts", label: "Drafts", icon: FileText },
    { id: "platforms", label: "Platforms", icon: ShareNetwork },
    { id: "analytics", label: "Analytics", icon: ChartBar },
  ];
  return (
    <div
      className={
        embedded
          ? "space-y-4"
          : "min-h-screen space-y-4 bg-[#fffaf6] p-4 sm:p-6"
      }
    >
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#fffaf6] py-1">
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-orange-100 text-orange-700">
            <Megaphone size={29} weight="duotone" aria-hidden="true" />
          </span>
          <div>
            <p className="m-0 text-xs font-extrabold uppercase tracking-wider text-orange-700">
              Satyam International School
            </p>
            <h1 className="m-0 text-3xl font-extrabold tracking-tight text-[#10234f]">
              Social Posts
            </h1>
            <p className="mb-0 mt-0.5 text-sm text-slate-600">
              Manage social media posts, schedules and published content for
              school channels.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            href="/social"
            target="_blank"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-orange-300 bg-white px-4 text-sm font-bold text-orange-700 hover:bg-orange-50"
          >
            <ArrowSquareOut size={18} />
            View Social Page
          </Link>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setView("create");
              document
                .getElementById("social-post-form")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
            disabled={!can("socialPosts.create")}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-50"
          >
            <Plus size={18} weight="bold" />
            Add Post
          </button>
        </div>
      </header>
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}
      <div className="grid gap-4 xl:grid-cols-[265px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <nav
            aria-label="Social post sections"
            className="rounded-2xl border border-[#eee5df] bg-white p-3 shadow-sm"
          >
            <ul className="m-0 space-y-1 p-0">
              {navigation.map(({ id, label, icon: Icon }) => (
                <li key={id} className="list-none">
                  <button
                    type="button"
                    onClick={() => {
                      setView(id);
                      setPage(1);
                    }}
                    className={`flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-bold transition ${view === id ? "bg-orange-100 text-orange-700" : "text-[#10234f] hover:bg-orange-50"}`}
                  >
                    <Icon size={20} aria-hidden="true" />
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
          <section className="rounded-2xl border border-[#eee5df] bg-white p-4 shadow-sm">
            <h2 className="m-0 flex items-center gap-2 text-base font-extrabold text-[#10234f]">
              <ChartBar size={20} className="text-orange-600" />
              Post Overview
            </h2>
            <div className="mt-3 space-y-2">
              {[
                [
                  "Total Posts",
                  posts.length,
                  "bg-blue-100 text-blue-700",
                  Stack,
                ],
                [
                  "Published",
                  published,
                  "bg-emerald-100 text-emerald-700",
                  CheckCircle,
                ],
                [
                  "Scheduled",
                  scheduled,
                  "bg-amber-100 text-amber-700",
                  CalendarCheck,
                ],
                ["Drafts", drafts, "bg-sky-100 text-sky-700", FileText],
              ].map(([label, value, tone, Icon]) => {
                const MetricIcon = Icon as typeof Stack;
                return (
                  <div
                    key={String(label)}
                    className="flex items-center gap-2 rounded-xl bg-slate-50 p-2"
                  >
                    <span
                      className={`grid size-8 place-items-center rounded-lg ${String(tone)}`}
                    >
                      <MetricIcon size={18} aria-hidden="true" />
                    </span>
                    <span className="flex-1 text-xs font-semibold text-slate-700">
                      {String(label)}
                    </span>
                    <strong className="text-sm text-[#10234f]">
                      {Number(value)}
                    </strong>
                  </div>
                );
              })}
            </div>
          </section>
        </aside>
        <div className="space-y-4 min-w-0">
          {view === "create" && (
            <form
              id="social-post-form"
              onSubmit={save}
              className="space-y-4 rounded-2xl border border-[#eee5df] bg-white p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-orange-100 text-orange-700">
                  <PencilSimple size={21} />
                </span>
                <div>
                  <h2 className="m-0 text-lg font-extrabold text-[#10234f]">
                    {editingId ? "Edit Social Post" : "Add a Social Post"}
                  </h2>
                  <p className="mb-0 mt-0.5 text-sm text-slate-600">
                    Create and publish a post for the school&apos;s social media
                    channels.
                  </p>
                </div>
              </div>
              <div>
                <FieldLabel
                  htmlFor="social-url"
                  className="mb-1 block text-xs font-bold text-[#10234f]"
                >
                  Post link (optional)
                </FieldLabel>
                <div className="flex flex-wrap gap-2">
                  <div className="relative min-w-[220px] flex-1">
                    <LinkSimple
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      id="social-url"
                      type="url"
                      value={url}
                      onChange={(event) => setUrl(event.target.value)}
                      className={`${input} pl-9`}
                      placeholder="https://..."
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void resolve()}
                    disabled={!can("socialPosts.create")}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-orange-300 px-4 text-sm font-bold text-orange-700 hover:bg-orange-50 disabled:opacity-50"
                  >
                    <LinkSimple size={17} />
                    Resolve Link
                  </button>
                </div>
                <p className="mb-0 mt-1 text-xs text-slate-500">
                  Paste a social media link (e.g., Instagram, Facebook, YouTube)
                  to identify the channel.
                </p>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <FieldLabel className="block text-xs font-bold text-[#10234f]">
                  Title <span className="text-red-600">*</span>
                  <input
                    required
                    maxLength={180}
                    value={title}
                    onChange={(event) => setTitle(event.target.value)}
                    className={`${input} mt-1`}
                    placeholder="Enter post title (e.g., Annual Sports Day 2026)"
                  />
                </FieldLabel>
                <FieldLabel className="block text-xs font-bold text-[#10234f]">
                  Category
                  <input
                    maxLength={60}
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className={`${input} mt-1`}
                    placeholder="Select or enter a category"
                  />
                </FieldLabel>
              </div>
              <FieldLabel className="block text-xs font-bold text-[#10234f]">
                Caption
                <textarea
                  maxLength={2000}
                  value={caption}
                  onChange={(event) => setCaption(event.target.value)}
                  rows={3}
                  className={`${input} mt-1 resize-y`}
                  placeholder="Write a post caption (event details, highlights, hashtags, etc.)"
                />
                <span className="mt-1 block text-right font-normal text-slate-500">
                  {caption.length} / 2,000
                </span>
              </FieldLabel>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[.8fr_1.3fr]">
                <FieldLabel className="block text-xs font-bold text-[#10234f]">
                  Posted on
                  <DatePicker
                    type="date"
                    value={postedAt}
                    onChange={(event) => setPostedAt(event.target.value)}
                    className={`${input} mt-1`}
                   />
                </FieldLabel>
                <div className="block">
                  <span className="mb-1 block text-xs font-bold text-[#10234f]">
                    Platform
                  </span>
                  <div className="flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-700">
                    {url ? (
                      <>
                        <ShareNetwork size={18} className="text-orange-600" />
                        Detected from post link when saved
                      </>
                    ) : (
                      "Platform is determined from the post link"
                    )}
                  </div>
                </div>
              </div>
              <FieldLabel className="inline-flex min-h-8 items-center gap-2 text-sm font-semibold text-[#10234f]">
                <Checkbox
                  checked={isPinned}
                  onChange={(event) => setIsPinned(event.target.checked)}
                  className="size-4 accent-orange-600" />
                Pin this post (show at top)
              </FieldLabel>
              <div className="grid gap-4 lg:grid-cols-2">
                <FieldLabel className="block text-xs font-bold text-[#10234f]">
                  Remote thumbnail (HTTPS URL)
                  <span className="relative mt-1 block">
                    <Image
                      size={17}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                    />
                    <input
                      type="url"
                      value={thumbnail?.url || ""}
                      onChange={(event) =>
                        setThumbnail(
                          event.target.value
                            ? { url: event.target.value }
                            : undefined,
                        )
                      }
                      className={`${input} pl-9`}
                      placeholder="https://..."
                    />
                  </span>
                </FieldLabel>
                <div>
                  <span className="mb-1 block text-xs font-bold text-[#10234f]">
                    Or upload a thumbnail (image, max 5 MB)
                  </span>
                  <div className="rounded-xl border border-dashed border-slate-300 p-3">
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
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2">
                  <FileText size={18} className="text-slate-600" />
                  <Select
                    aria-label="Post status"
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as SocialPost["status"])
                    }
                    className="min-h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </Select>
                </div>
                <div className="flex gap-2">
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="min-h-10 rounded-xl border px-4 text-sm font-bold text-slate-600"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={
                      saving ||
                      !can(
                        status === "published"
                          ? "socialPosts.publish"
                          : editingId
                            ? "socialPosts.edit"
                            : "socialPosts.create",
                      )
                    }
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-orange-600 px-5 text-sm font-bold text-white hover:bg-orange-700 disabled:opacity-50"
                  >
                    <Plus size={17} />
                    {saving
                      ? "Saving…"
                      : editingId
                        ? "Save Changes"
                        : "Save Post"}
                  </button>
                </div>
              </div>
            </form>
          )}
          {view === "analytics" ? (
            <section className="rounded-2xl border border-[#eee5df] bg-white p-6 shadow-sm">
              <h2 className="m-0 text-lg font-extrabold text-[#10234f]">
                Social post analytics
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Published posts have received{" "}
                {posts.reduce((sum, post) => sum + (post.viewCount || 0), 0)}{" "}
                views and{" "}
                {posts.reduce((sum, post) => sum + (post.clickCount || 0), 0)}{" "}
                link clicks.
              </p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <OverviewMetric
                  label="Post views"
                  value={posts.reduce(
                    (sum, post) => sum + (post.viewCount || 0),
                    0,
                  )}
                />
                <OverviewMetric
                  label="Link clicks"
                  value={posts.reduce(
                    (sum, post) => sum + (post.clickCount || 0),
                    0,
                  )}
                />
              </div>
            </section>
          ) : null}
          {view !== "analytics" && (
            <section className="overflow-hidden rounded-2xl border border-[#eee5df] bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-orange-100 text-orange-700">
                    <Stack size={22} />
                  </span>
                  <div>
                    <h2 className="m-0 text-lg font-extrabold text-[#10234f]">
                      Posts ({filtered.length})
                    </h2>
                    <p className="mb-0 mt-0.5 text-sm text-slate-600">
                      List of social posts with status, platform and published
                      details.
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid gap-2 px-4 pb-4 sm:grid-cols-[minmax(220px,1fr)_170px_150px] sm:px-5">
                <FieldLabel className="relative block">
                  <span className="sr-only">Search posts</span>
                  <MagnifyingGlass
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />
                  <input
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }}
                    className={`${input} pl-9`}
                    placeholder="Search by title or caption..."
                  />
                </FieldLabel>
                <Select
                  aria-label="Filter by platform"
                  value={platformFilter}
                  onChange={(event) => {
                    setPlatformFilter(event.target.value);
                    setPage(1);
                  }}
                  className={input}
                >
                  <option value="all">All Platforms</option>
                  {[
                    "instagram",
                    "facebook",
                    "youtube",
                    "x",
                    "linkedin",
                    "other",
                  ].map((platform) => (
                    <option key={platform} value={platform}>
                      {platformLabel(platform as SocialPost["platform"])}
                    </option>
                  ))}
                </Select>
                <Select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setPage(1);
                  }}
                  className={input}
                >
                  <option value="all">All Statuses</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </Select>
              </div>
              <div className="overflow-x-auto border-t border-[#f0e8e3]">
                <Table className="w-full min-w-[900px] border-collapse text-left text-sm">
                  <TableHeader className="bg-[#fff5ee] text-[#10234f]">
                    <TableRow>
                      {[
                        "#",
                        "Thumbnail",
                        "Title",
                        "Platform",
                        "Category",
                        "Status",
                        "Posted On",
                        "Pinned",
                        "Actions",
                      ].map((heading) => (
                        <TableHead
                          key={heading}
                          className="px-3 py-3 text-xs font-extrabold"
                        >
                          {heading}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-[#f0e8e3]">
                    {visiblePosts.map((post, index) => (
                      <TableRow key={post.id} className="hover:bg-orange-50/40">
                        <TableCell className="px-3 py-3 text-xs text-slate-500">
                          {(page - 1) * pageSize + index + 1}
                        </TableCell>
                        <TableCell className="px-3 py-2">
                          <div className="grid size-12 place-items-center overflow-hidden rounded-lg bg-orange-50">
                            {post.thumbnail?.url ? (
                              <img
                                src={post.thumbnail.url}
                                alt=""
                                className="size-full object-cover"
                              />
                            ) : (
                              <Image size={20} className="text-orange-600" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[240px] px-3 py-3">
                          <span className="block truncate font-bold text-[#10234f]">
                            {post.title}
                          </span>
                          <span className="block truncate text-xs text-slate-500">
                            {post.caption || post.url}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800">
                            {platformLabel(post.platform)}
                          </span>
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          {post.category || "—"}
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <PostStatus status={post.status} />
                        </TableCell>
                        <TableCell className="whitespace-nowrap px-3 py-3">
                          {dateLabel(post.postedAt)}
                        </TableCell>
                        <TableCell className="px-3 py-3 text-center">
                          {post.isPinned ? (
                            <span className="text-orange-600">●</span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="px-3 py-3">
                          <div className="flex gap-1.5">
                            <a
                              href={post.url}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={`View ${post.title}`}
                              title="View post"
                              className={iconButton}
                            >
                              <Eye size={17} />
                            </a>
                            <button
                              type="button"
                              aria-label={`Edit ${post.title}`}
                              title="Edit post"
                              disabled={!can("socialPosts.edit")}
                              onClick={() => edit(post)}
                              className={iconButton}
                            >
                              <PencilSimple size={17} />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${post.title}`}
                              title="Delete post"
                              disabled={!can("socialPosts.delete")}
                              onClick={() => void remove(post)}
                              className={`${iconButton} text-red-600`}
                            >
                              <Trash size={17} />
                            </button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              {filtered.length === 0 && (
                <p className="m-4 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-600">
                  No social posts match these filters.
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs text-slate-600 sm:px-5">
                <span>
                  Showing {filtered.length ? (page - 1) * pageSize + 1 : 0} to{" "}
                  {Math.min(page * pageSize, filtered.length)} of{" "}
                  {filtered.length} posts
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    aria-label="Previous page"
                    className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
                  >
                    ‹
                  </button>
                  <span className="grid size-9 place-items-center rounded-lg bg-orange-600 font-bold text-white">
                    {page}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pageCount}
                    onClick={() =>
                      setPage((value) => Math.min(pageCount, value + 1))
                    }
                    aria-label="Next page"
                    className="grid size-9 place-items-center rounded-lg border disabled:opacity-40"
                  >
                    ›
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function OverviewMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl bg-orange-50 p-4">
      <p className="m-0 text-sm text-slate-600">{label}</p>
      <p className="mb-0 mt-1 text-2xl font-black text-[#10234f]">{value}</p>
    </div>
  );
}
function PostStatus({ status }: { status: SocialPost["status"] }) {
  const tone =
    status === "published"
      ? "bg-emerald-100 text-emerald-800"
      : status === "draft"
        ? "bg-slate-100 text-slate-700"
        : "bg-amber-100 text-amber-800";
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-bold capitalize ${tone}`}
    >
      {status}
    </span>
  );
}
