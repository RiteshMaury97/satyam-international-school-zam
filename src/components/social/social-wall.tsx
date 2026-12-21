"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import {
  ArrowRight,
  CalendarDays,
  Eye,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Share2,
  X as CloseIcon,
} from "lucide-react";
import {
  FacebookLogo,
  InstagramLogo,
  LinkedinLogo,
  XLogo,
  YoutubeLogo,
} from "@/components/common/brand-icons";
import type { SocialPost } from "@/lib/social/types";
import { formatSchoolDate } from "@/lib/format/date";

declare global {
  interface Window {
    instgrm?: { Embeds: { process(): void } };
    twttr?: { widgets: { load(element?: HTMLElement): void } };
  }
}
export function SocialWall({ posts }: { posts: SocialPost[] }) {
  const [active, setActive] = useState<SocialPost | null>(null);
  const [copied, setCopied] = useState(false);
  const modalRef = useRef<HTMLElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);
  function open(post: SocialPost) {
    setActive(post);
    void fetch("/api/admin/social-posts/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: post.id, kind: "viewCount" }),
    });
  }
  const close = () => setActive(null);
  async function sharePost() {
    if (!active) return;
    try {
      await navigator.clipboard.writeText(active.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.open(active.url, "_blank", "noopener,noreferrer");
    }
  }
  useEffect(() => {
    if (!active) {
      returnFocusRef.current?.focus();
      return;
    }
    returnFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const first = modalRef.current?.querySelector<HTMLElement>(
      "button, a[href], iframe[tabindex]",
    );
    first?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !modalRef.current) return;
      const items = [
        ...modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], iframe[tabindex="0"]',
        ),
      ];
      if (!items.length) return;
      const firstItem = items[0];
      const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [active]);
  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <article
            key={post.id}
            className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <button
              onClick={() => open(post)}
              className="block w-full text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400"
              aria-label={`View ${post.title} on ${post.platform}`}
            >
              <div className="flex items-center justify-between px-4 pt-4">
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${post.platform === "instagram" ? "bg-pink-100 text-pink-700" : post.platform === "facebook" ? "bg-blue-100 text-blue-700" : post.platform === "youtube" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"}`}
                >
                  {post.platform}
                </span>
                <span aria-hidden="true" className="text-xl text-orange-600">
                  ↗
                </span>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-slate-200 bg-white">
                  <img
                    src="/sis-logo.png"
                    alt=""
                    className="h-full w-full object-contain p-1"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-extrabold text-[#142b50]">
                    {post.authorName || "Satyam International School"}
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    {post.authorHandle || "@SatyamInternationalSchool"}
                  </span>
                </span>
              </div>
              <div className="relative mx-3 aspect-[1.6/1] overflow-hidden rounded-xl bg-slate-100">
                {post.thumbnail?.url ? (
                  <img
                    src={post.thumbnail.url}
                    alt={post.title}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-300 hover:scale-[1.02]"
                  />
                ) : (
                  <div
                    className="flex h-full items-center justify-center text-slate-300"
                    aria-hidden="true"
                  >
                    <ImageIcon size={48} strokeWidth={1.5} />
                  </div>
                )}
                {post.isPinned && (
                  <span className="absolute right-3 top-3 rounded-full bg-orange-600 px-3 py-1 text-xs font-semibold text-white">
                    Pinned
                  </span>
                )}
              </div>
              <div className="p-4">
                <h2 className="font-extrabold text-[#142b50]">{post.title}</h2>
                <p className="mt-2 line-clamp-3 text-sm leading-5 text-slate-600">
                  {post.caption}
                </p>
                <span className="mt-4 inline-block text-sm font-semibold text-orange-700">
                  View post{" "}
                  <ArrowRight
                    size={16}
                    className="ml-1 inline"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          </article>
        ))}
      </div>
      {active && (
        <div
          role="presentation"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close();
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
        >
          <section
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="social-modal-title"
            className="relative max-h-[94vh] w-full max-w-7xl overflow-y-auto rounded-2xl border border-orange-100 bg-white p-5 shadow-2xl sm:p-7"
          >
            <button
              autoFocus
              onClick={close}
              className="absolute right-4 top-4 grid size-12 place-items-center rounded-xl border border-orange-300 text-2xl text-orange-700 hover:bg-orange-50"
              aria-label="Close embed"
            >
              <CloseIcon size={22} aria-hidden="true" />
            </button>
            <header className="mb-6 flex items-center gap-4 pr-16">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-50 text-orange-600">
                {active.platform === "youtube" ? (
                  <YoutubeLogo size={26} />
                ) : active.platform === "facebook" ? (
                  <FacebookLogo size={26} />
                ) : active.platform === "linkedin" ? (
                  <LinkedinLogo size={26} />
                ) : active.platform === "instagram" ? (
                  <InstagramLogo size={26} />
                ) : active.platform === "x" ? (
                  <XLogo size={26} />
                ) : (
                  <Link2 size={26} aria-hidden="true" />
                )}
              </span>
              <span className="h-12 w-1 rounded-full bg-orange-500" />
              <div>
                <h2
                  id="social-modal-title"
                  className="text-xl font-extrabold capitalize text-[#142b50] sm:text-2xl"
                >
                  {active.platform} Post
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Content from our official {active.platform} handle.
                </p>
              </div>
            </header>
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,.9fr)]">
              <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 sm:p-4">
                {active.platform === "instagram" ? (
                  <>
                    <Script
                      src="https://www.instagram.com/embed.js"
                      strategy="lazyOnload"
                      onLoad={() => window.instgrm?.Embeds.process()}
                    />
                    <blockquote
                      className="instagram-media mx-auto min-h-64 w-full max-w-[540px]"
                      data-instgrm-permalink={`${active.url}/`}
                      data-instgrm-version="14"
                    />
                  </>
                ) : active.platform === "x" ? (
                  <>
                    <Script
                      src="https://platform.twitter.com/widgets.js"
                      strategy="lazyOnload"
                      onLoad={() => window.twttr?.widgets.load()}
                    />
                    <blockquote className="twitter-tweet">
                      <a href={active.url}>View this post on X</a>
                    </blockquote>
                  </>
                ) : active.embedUrl ? (
                  <iframe
                    title={`${active.platform} post`}
                    src={active.embedUrl}
                    loading="lazy"
                    className="h-[65vh] min-h-80 w-full rounded-lg border"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <div className="flex min-h-48 items-center justify-center rounded-xl bg-slate-50 p-8 text-center text-slate-600">
                    The embed may be blocked or unavailable. Open the original
                    post to view it.
                  </div>
                )}
              </div>
              <aside className="flex flex-col border-orange-100 lg:border-l lg:pl-6">
                <div className="w-fit rounded-xl bg-orange-50 px-4 py-3 text-sm font-bold capitalize text-orange-700">
                  ▦　{active.category || "School Update"}
                </div>
                <h3 className="mt-5 text-2xl font-black leading-tight text-[#142b50]">
                  {active.title}
                </h3>
                {active.caption && (
                  <p className="mt-3 text-base leading-7 text-slate-600">
                    {active.caption}
                  </p>
                )}
                <div className="my-5 space-y-3 border-y border-orange-100 py-5 text-sm">
                  <div className="grid grid-cols-[24px_1fr_auto] items-center gap-3">
                    <CalendarDays
                      size={20}
                      className="text-orange-600"
                      aria-hidden="true"
                    />
                    <span className="text-slate-600">Posted on</span>
                    <span className="font-semibold text-[#142b50]">
                      {active.postedAt
                        ? formatSchoolDate(active.postedAt)
                        : "—"}
                    </span>
                  </div>
                  <div className="grid grid-cols-[24px_1fr_auto] items-center gap-3">
                    {active.platform === "instagram" ? (
                      <InstagramLogo size={20} />
                    ) : active.platform === "facebook" ? (
                      <FacebookLogo size={20} />
                    ) : active.platform === "youtube" ? (
                      <YoutubeLogo size={20} />
                    ) : active.platform === "linkedin" ? (
                      <LinkedinLogo size={20} />
                    ) : active.platform === "x" ? (
                      <XLogo size={20} />
                    ) : (
                      <Link2 size={20} aria-hidden="true" />
                    )}
                    <span className="text-slate-600">Platform</span>
                    <span className="font-semibold capitalize text-[#142b50]">
                      {active.platform}
                    </span>
                  </div>
                  <div className="grid grid-cols-[24px_1fr_auto] items-center gap-3">
                    <Eye
                      size={20}
                      className="text-orange-600"
                      aria-hidden="true"
                    />
                    <span className="text-slate-600">Views</span>
                    <span className="font-semibold text-[#142b50]">
                      {active.viewCount.toLocaleString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-[24px_1fr_auto] items-center gap-3">
                    <ExternalLink
                      size={20}
                      className="text-orange-600"
                      aria-hidden="true"
                    />
                    <span className="text-slate-600">Link visits</span>
                    <span className="font-semibold text-[#142b50]">
                      {active.clickCount.toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={sharePost}
                    className="min-h-12 rounded-xl border border-orange-500 px-4 font-bold text-[#142b50] hover:bg-orange-50"
                  >
                    <Share2
                      size={18}
                      className="mr-2 inline"
                      aria-hidden="true"
                    />
                    {copied ? "Link copied" : "Share"}
                  </button>
                </div>
                <p className="mt-4 text-xs leading-5 text-slate-500">
                  The embedded post is provided by {active.platform} and may use
                  its own cookies.
                </p>
              </aside>
            </div>
            <a
              href={active.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                void fetch("/api/admin/social-posts/metrics", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id: active.id, kind: "clickCount" }),
                })
              }
              className="mt-4 inline-flex rounded-xl bg-orange-600 px-5 py-3 font-bold text-white hover:bg-orange-700"
            >
              Open on {active.platform}
            </a>
          </section>
        </div>
      )}
    </>
  );
}
