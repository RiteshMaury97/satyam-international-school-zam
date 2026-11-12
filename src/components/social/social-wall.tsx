"use client";
import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import type { SocialPost } from "@/lib/social/types";

declare global {
  interface Window {
    instgrm?: { Embeds: { process(): void } };
    twttr?: { widgets: { load(element?: HTMLElement): void } };
  }
}
export function SocialWall({ posts }: { posts: SocialPost[] }) {
  const [active, setActive] = useState<SocialPost | null>(null);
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
  useEffect(() => {
    if (!active) {
      returnFocusRef.current?.focus();
      return;
    }
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const first = modalRef.current?.querySelector<HTMLElement>("button, a[href], iframe[tabindex]");
    first?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") { event.preventDefault(); close(); return; }
      if (event.key !== "Tab" || !modalRef.current) return;
      const items = [...modalRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], iframe[tabindex="0"]')];
      if (!items.length) return;
      const firstItem = items[0]; const lastItem = items[items.length - 1];
      if (event.shiftKey && document.activeElement === firstItem) { event.preventDefault(); lastItem.focus(); }
      else if (!event.shiftKey && document.activeElement === lastItem) { event.preventDefault(); firstItem.focus(); }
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
                <span className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${post.platform === "instagram" ? "bg-pink-100 text-pink-700" : post.platform === "facebook" ? "bg-blue-100 text-blue-700" : post.platform === "youtube" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"}`}>{post.platform}</span>
                <span aria-hidden="true" className="text-xl text-orange-600">↗</span>
              </div>
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-slate-200 bg-white"><img src="/sis-logo.png" alt="" className="h-full w-full object-contain p-1" /></span>
                <span className="min-w-0"><span className="block truncate text-sm font-extrabold text-[#142b50]">{post.authorName || "Satyam International School"}</span><span className="block truncate text-xs text-slate-500">{post.authorHandle || "@SatyamInternationalSchool"}</span></span>
              </div>
              <div className="relative mx-3 aspect-[1.6/1] overflow-hidden rounded-xl bg-slate-100">
                {post.thumbnail?.url ? (
                  <img src={post.thumbnail.url} alt={post.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-300 hover:scale-[1.02]" />
                ) : (
                  <div
                    className="flex h-full items-center justify-center text-5xl text-slate-300"
                    aria-hidden="true"
                  >
                    ◎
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
                  View post →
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
            className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5"
          >
            <button
              autoFocus
              onClick={close}
              className="absolute right-4 top-3 rounded p-2 text-2xl"
              aria-label="Close embed"
            >
              ×
            </button>
            <h2 id="social-modal-title" className="pr-10 text-xl font-bold">
              {active.title}
            </h2>
            <p className="my-3 text-xs text-slate-600">
              Content loaded from {active.platform}, which may set its own
              cookies.
            </p>
            {active.platform === "instagram" ? (
              <>
                <Script src="https://www.instagram.com/embed.js" strategy="lazyOnload" onLoad={() => window.instgrm?.Embeds.process()} />
                <blockquote className="instagram-media mx-auto min-h-64 w-full max-w-[540px]" data-instgrm-permalink={`${active.url}/`} data-instgrm-version="14" />
              </>
            ) : active.platform === "x" ? (
              <>
                <Script src="https://platform.twitter.com/widgets.js" strategy="lazyOnload" onLoad={() => window.twttr?.widgets.load()} />
                <blockquote className="twitter-tweet"><a href={active.url}>View this post on X</a></blockquote>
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
                The embed may be blocked or unavailable. Open the original post
                to view it.
              </div>
            )}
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
              className="mt-4 inline-flex rounded-lg bg-orange-600 px-4 py-2 font-semibold text-white"
            >
              Open on {active.platform}
            </a>
          </section>
        </div>
      )}
    </>
  );
}

