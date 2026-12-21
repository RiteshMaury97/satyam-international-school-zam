"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  Expand,
  Image as ImageIcon,
  Minimize2,
  X,
} from "lucide-react";
import { GalleryImage } from "@/components/gallery/gallery-image";
import type { GalleryPhoto } from "@/lib/gallery-data";
import { getMediaUrl } from "@/lib/media-url";

type GalleryLightboxProps = {
  photos: GalleryPhoto[];
  activeIndex: number;
  albumTitle?: string;
  onClose: () => void;
  onChange: (index: number) => void;
};

export function GalleryLightbox({
  photos,
  activeIndex,
  albumTitle = "SIS Memories",
  onClose,
  onChange,
}: GalleryLightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const callbacksRef = useRef<{
    onClose: () => void;
    previous: () => void;
    next: () => void;
  }>({ onClose, previous: () => {}, next: () => {} });
  const [imageError, setImageError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const photo = photos[activeIndex];

  const previous = useCallback(
    () => onChange((activeIndex - 1 + photos.length) % photos.length),
    [activeIndex, onChange, photos.length],
  );
  const next = useCallback(
    () => onChange((activeIndex + 1) % photos.length),
    [activeIndex, onChange, photos.length],
  );
  callbacksRef.current = { onClose, previous, next };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeButtonRef.current?.focus();
    const scrollY = window.scrollY;
    const htmlStyle = document.documentElement.style;
    const bodyStyle = document.body.style;
    const previousHtmlOverflow = htmlStyle.overflow;
    const previousHtmlOverscrollBehavior = htmlStyle.overscrollBehavior;
    const previousHtmlScrollBehavior = htmlStyle.scrollBehavior;
    const previousBodyOverflow = bodyStyle.overflow;
    const previousBodyPosition = bodyStyle.position;
    const previousBodyTop = bodyStyle.top;
    const previousBodyWidth = bodyStyle.width;
    htmlStyle.overflow = "hidden";
    htmlStyle.overscrollBehavior = "none";
    htmlStyle.scrollBehavior = "auto";
    document.body.style.overflow = "hidden";
    bodyStyle.position = "fixed";
    bodyStyle.top = `-${scrollY}px`;
    bodyStyle.width = "100%";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        callbacksRef.current.onClose();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        callbacksRef.current.previous();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        callbacksRef.current.next();
        return;
      }
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    function onFullscreenChange() {
      setIsFullscreen(document.fullscreenElement === dialogRef.current);
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      htmlStyle.overflow = previousHtmlOverflow;
      htmlStyle.overscrollBehavior = previousHtmlOverscrollBehavior;
      bodyStyle.overflow = previousBodyOverflow;
      bodyStyle.position = previousBodyPosition;
      bodyStyle.top = previousBodyTop;
      bodyStyle.width = previousBodyWidth;
      window.scrollTo(0, scrollY);
      htmlStyle.scrollBehavior = previousHtmlScrollBehavior;
      if (document.fullscreenElement === dialogRef.current) {
        try {
          void document.exitFullscreen().catch(() => {
            // The document may no longer be active while the lightbox unmounts.
          });
        } catch {
          // Fullscreen cleanup is best-effort when the document is inactive.
        }
      }
      previousFocusRef.current?.focus();
    };
  }, [mounted]);

  useEffect(() => {
    setImageError(false);
    document
      .querySelector<HTMLButtonElement>(
        `[data-gallery-thumbnail="${activeIndex}"]`,
      )
      ?.scrollIntoView({
        block: "nearest",
        inline: "center",
        behavior: "smooth",
      });
  }, [activeIndex]);

  const onTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const onTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) previous();
      else next();
    }
  };

  const toggleFullscreen = async () => {
    if (!dialogRef.current) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await dialogRef.current.requestFullscreen();
    } catch {
      setIsFullscreen(false);
    }
  };

  if (!photo || !mounted) return null;

  const mediaUrl = getMediaUrl({ path: photo.publicId, url: photo.secureUrl });
  const downloadName = `${photo.title.replace(/[\\/:*?"<>|]/g, "-") || `sis-memory-${activeIndex + 1}`}.jpg`;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#fff7ef]/80 p-2 backdrop-blur-md sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`${albumTitle} photo viewer`}
        className="relative flex h-[min(96vh,940px)] max-h-[96vh] w-full max-w-[1368px] flex-col gap-3 overflow-hidden rounded-[1.5rem] border border-[#f47514] bg-[#fff9f4] p-3 shadow-[0_28px_90px_rgba(4,16,41,0.45)] outline-none sm:gap-4 sm:rounded-[1.8rem] sm:p-5 lg:p-6"
      >
        <header className="flex shrink-0 items-center gap-3 sm:gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#f47514] text-white sm:size-14 sm:rounded-2xl">
            <ImageIcon size={25} strokeWidth={2.2} aria-hidden="true" />
          </div>
          <div
            aria-hidden="true"
            className="h-10 w-1 shrink-0 rounded-full bg-[#f47514] sm:h-12"
          />
          <div className="min-w-0 flex-1">
            <h2 className="m-0 truncate text-sm font-extrabold leading-5 text-[#142b56] sm:text-lg sm:leading-6">
              {albumTitle}
            </h2>
            <p className="mb-0 mt-0.5 text-xs font-medium text-[#526589] sm:text-sm">
              SIS Memories
            </p>
          </div>
          <span
            className="hidden shrink-0 rounded-xl bg-[#ffeadb] px-4 py-3 text-base font-bold tabular-nums text-[#142b56] sm:inline-flex"
            aria-live="polite"
            aria-label={`Photo ${activeIndex + 1} of ${photos.length}`}
          >
            {activeIndex + 1} / {photos.length}
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-full text-[#142b56] transition hover:bg-[#ffeadb] hover:text-[#e36005] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f47514] sm:size-12"
          >
            <X size={29} strokeWidth={2.4} />
          </button>
        </header>

        <div
          className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl bg-[#0b1a38] px-12 py-3 sm:px-16 sm:py-4"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button
            type="button"
            onClick={previous}
            aria-label="Previous photo"
            className="absolute left-2 z-10 inline-flex size-10 items-center justify-center rounded-full border-2 border-[#f47514] bg-[#fff9f4] text-[#142b56] shadow-lg transition hover:bg-[#f47514] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:left-4 sm:size-12"
          >
            <ArrowLeft size={23} strokeWidth={2.7} />
          </button>

          {imageError ? (
            <div className="flex h-full w-full items-center justify-center rounded-xl bg-white/5 text-sm text-white/80">
              This photo could not be loaded.
            </div>
          ) : (
            <GalleryImage
              photo={photo}
              sizes="(max-width: 639px) 90vw, 80vw"
              priority
              className="h-full w-full rounded-xl object-contain"
              onError={() => setImageError(true)}
            />
          )}

          <button
            type="button"
            onClick={next}
            aria-label="Next photo"
            className="absolute right-2 z-10 inline-flex size-10 items-center justify-center rounded-full border-2 border-[#f47514] bg-[#fff9f4] text-[#142b56] shadow-lg transition hover:bg-[#f47514] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-4 sm:size-12"
          >
            <ArrowRight size={23} strokeWidth={2.7} />
          </button>
        </div>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 sm:gap-4">
          <a
            href={mediaUrl}
            download={downloadName}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#f47514] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#dc5d08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142b56]"
          >
            <Download size={19} aria-hidden="true" />
            <span>Download</span>
          </a>

          <div
            role="group"
            aria-label="Choose photo"
            className="order-3 flex w-full snap-x snap-mandatory items-center justify-start gap-2 overflow-x-auto px-1 pb-1 sm:order-none sm:w-auto sm:max-w-[min(56vw,740px)] sm:flex-1 sm:justify-center"
          >
            {photos.map((thumbnail, index) => (
              <button
                key={thumbnail.id}
                type="button"
                data-gallery-thumbnail={index}
                onClick={() => onChange(index)}
                aria-label={`Show photo ${index + 1}: ${thumbnail.title}`}
                aria-pressed={index === activeIndex}
                className={`relative h-[4.2rem] w-[5.6rem] shrink-0 snap-center overflow-hidden rounded-xl border-2 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f47514] sm:h-[4.5rem] sm:w-[6.4rem] ${index === activeIndex ? "border-[#f47514] shadow-[0_0_0_2px_rgba(244,117,20,0.18)]" : "border-[#ead6c8] opacity-80 hover:border-orange-300 hover:opacity-100"}`}
              >
                <GalleryImage
                  photo={thumbnail}
                  sizes="104px"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "View fullscreen"}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#f47514] bg-[#fff9f4] px-3 text-sm font-bold text-[#e36005] transition hover:bg-[#ffeadb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142b56] sm:px-4"
          >
            {isFullscreen ? (
              <Minimize2 size={18} aria-hidden="true" />
            ) : (
              <Expand size={18} aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            </span>
          </button>
        </div>

        <footer className="flex shrink-0 flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-xs font-medium text-[#142b56] sm:text-sm">
          <span className="sm:hidden" aria-live="polite">
            {activeIndex + 1} / {photos.length}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1">
            <ArrowLeft size={15} aria-hidden="true" />
            <ArrowRight size={15} aria-hidden="true" /> Use arrow keys to browse
          </span>
          <span className="hidden sm:inline text-[#f47514]" aria-hidden="true">
            •
          </span>
          <span>Swipe to change photos · Esc to close</span>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
