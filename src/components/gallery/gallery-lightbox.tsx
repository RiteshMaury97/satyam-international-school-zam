"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  }>({
    onClose,
    previous: () => {},
    next: () => {},
  });
  const photo = photos[activeIndex];

  const previous = useCallback(() => {
    onChange((activeIndex - 1 + photos.length) % photos.length);
  }, [activeIndex, onChange, photos.length]);

  const next = useCallback(() => {
    onChange((activeIndex + 1) % photos.length);
  }, [activeIndex, onChange, photos.length]);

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
        const focusable: HTMLElement[] = Array.from(
          dialogRef.current.querySelectorAll(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter(
          (element): element is HTMLElement => element instanceof HTMLElement,
        );
        if (focusable.length === 0) return;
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
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > 0) previous();
      else next();
    }
  }

  if (!photo) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-deep/95 p-3 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Photo viewer: ${photo.title}`}
        className="relative flex max-h-full w-full max-w-6xl flex-col items-center outline-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="mb-3 flex w-full items-center justify-between gap-4 text-white">
          <p
            className="min-w-0 truncate text-sm font-medium"
            aria-live="polite"
          >
            {photo.title}
          </p>
          <div className="flex shrink-0 items-center gap-3">
            <span className="text-xs text-white/65">
              {activeIndex + 1} / {photos.length}
            </span>
            <button
              type="button"
              onClick={() => setZoom((current) => Math.max(1, current - 0.5))}
              disabled={zoom <= 1}
              aria-label="Zoom out"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl text-white hover:bg-white/20 disabled:opacity-40"
            >
              −
            </button>
            <span className="min-w-12 text-center text-xs text-white/75">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((current) => Math.min(3, current + 0.5))}
              disabled={zoom >= 3}
              aria-label="Zoom in"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-xl text-white hover:bg-white/20 disabled:opacity-40"
            >
              +
            </button>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close photo viewer"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-2xl text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              ×
            </button>
          </div>
        </div>

        <div className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-auto">
          <button
            type="button"
            onClick={previous}
            aria-label="Previous photo"
            className="absolute left-0 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-brand-deep/50 text-3xl text-white hover:bg-brand-deep/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            ‹
          </button>
          {imageError ? (
            <div className="flex aspect-[4/3] w-full max-w-4xl items-center justify-center rounded-xl bg-white/10 text-sm text-white/75">
              This photo could not be loaded.
            </div>
          ) : (
            <div
              className="flex shrink-0 items-center justify-center"
              style={{ width: `${zoom * 100}%`, height: `${zoom * 76}vh` }}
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
            className="absolute right-0 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-brand-deep/50 text-3xl text-white hover:bg-brand-deep/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            ›
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-white/65">
          Use arrow keys to browse · Swipe to change photos
        </p>
      </div>
    </div>
  );
}
