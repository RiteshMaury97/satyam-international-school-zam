"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { GalleryImage } from "@/components/gallery/gallery-image";
import type { GalleryPhoto } from "@/lib/gallery-data";

type GalleryLightboxProps = {
  photos: GalleryPhoto[];
  activeIndex: number;
  onClose: () => void;
  onChange: (index: number) => void;
};

export function GalleryLightbox({
  photos,
  activeIndex,
  onClose,
  onChange,
}: GalleryLightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [imageError, setImageError] = useState(false);
  const [zoom, setZoom] = useState(1);
  const callbacksRef = useRef<{
    onClose: () => void;
    previous: () => void;
    next: () => void;
  }>({ onClose, previous: () => {}, next: () => {} });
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
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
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
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
    };
  }, []);

  useEffect(() => {
    setImageError(false);
    setZoom(1);
  }, [activeIndex]);

  function onTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }
  function onTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    const touch = event.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;
    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY))
      deltaX > 0 ? previous() : next();
  }

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#07152e]/95 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Photo viewer: ${photo.title}`}
        className="relative flex h-full max-h-[94vh] w-full max-w-6xl flex-col items-stretch outline-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="mb-3 flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#10234f] px-4 py-3 text-white shadow-lg sm:px-5">
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-orange-300">
              Our Labs
            </p>
            <h2
              className="m-0 text-base font-bold leading-snug sm:text-lg"
              aria-live="polite"
            >
              {photo.title}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <span className="mr-1 text-xs font-medium text-white/70">
              {activeIndex + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={() => setZoom((current) => Math.max(1, current - 0.5))}
              disabled={zoom <= 1}
              aria-label="Zoom out"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-300"
            >
              <Minus size={18} />
            </button>
            <span
              className="min-w-12 text-center text-sm font-semibold tabular-nums text-white/90"
              aria-live="polite"
            >
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((current) => Math.min(3, current + 0.5))}
              disabled={zoom >= 3}
              aria-label="Zoom in"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-300"
            >
              <Plus size={18} />
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close photo viewer"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white transition hover:bg-orange-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-auto rounded-2xl bg-black/25">
          <button
            type="button"
            onClick={previous}
            aria-label="Previous photo"
            className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#10234f]/85 text-3xl text-white shadow-lg hover:bg-[#10234f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            ‹
          </button>
          {imageError ? (
            <div className="flex aspect-[4/3] w-full max-w-4xl items-center justify-center rounded-xl bg-white/10 text-sm text-white/75">
              This photo could not be loaded.
            </div>
          ) : (
            <div
              className="flex shrink-0 items-center justify-center transition-[width,height] duration-200"
              style={{
                width: `${zoom * 100}%`,
                height: `${zoom * 100}%`,
                minWidth: `${zoom * 100}%`,
                minHeight: `${zoom * 100}%`,
              }}
            >
              <GalleryImage
                photo={photo}
                sizes="100vw"
                priority
                className="h-full w-full max-w-none rounded-lg object-contain"
                onError={() => setImageError(true)}
              />
            </div>
          )}
          <button
            type="button"
            onClick={next}
            aria-label="Next photo"
            className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#10234f]/85 text-3xl text-white shadow-lg hover:bg-[#10234f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            ›
          </button>
        </div>
        <p className="mb-0 mt-3 text-center text-xs text-white/70">
          Use arrow keys to browse · Swipe to change photos
        </p>
      </div>
    </div>
  );
}
