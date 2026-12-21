"use client";

import {
  RotateCw as ArrowClockwise,
  ZoomOut as MagnifyingGlassMinus,
  ZoomIn as MagnifyingGlassPlus,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const minZoom = 0.5;
const maxZoom = 3;

export function PaymentQrDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function closeDialog() {
    setIsOpen(false);
    setZoom(1);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-orange-300 bg-orange-50 px-4 text-sm font-bold text-orange-800 transition hover:bg-orange-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
      >
        <MagnifyingGlassPlus size={19} aria-hidden="true" />
        Open full-size QR code
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#10234f]/75 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-qr-dialog-title"
            className="flex max-h-[94dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-5">
              <div>
                <h2
                  id="payment-qr-dialog-title"
                  className="m-0 text-lg font-extrabold text-[#10234f]"
                >
                  SIS Payment QR Code
                </h2>
                <p className="mb-0 mt-0.5 text-xs text-slate-600">
                  Zoom in or out to scan the code clearly.
                </p>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDialog}
                aria-label="Close QR code"
                className="grid size-10 shrink-0 place-items-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-[#10234f] focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600"
              >
                <X size={21} aria-hidden="true" />
              </button>
            </header>

            <div className="flex flex-wrap items-center justify-center gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2.5">
              <button
                type="button"
                onClick={() =>
                  setZoom((current) => Math.max(minZoom, current - 0.25))
                }
                disabled={zoom <= minZoom}
                aria-label="Zoom out"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-bold text-[#10234f] transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <MagnifyingGlassMinus size={19} aria-hidden="true" />
                Zoom out
              </button>
              <span
                className="min-w-14 text-center text-sm font-bold tabular-nums text-slate-600"
                aria-live="polite"
              >
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setZoom((current) => Math.min(maxZoom, current + 0.25))
                }
                disabled={zoom >= maxZoom}
                aria-label="Zoom in"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-bold text-[#10234f] transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <MagnifyingGlassPlus size={19} aria-hidden="true" />
                Zoom in
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                disabled={zoom === 1}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-bold text-orange-700 transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowClockwise size={17} aria-hidden="true" />
                Reset
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-auto overscroll-contain bg-slate-100 p-3 sm:p-5">
              <div
                className="mx-auto transition-[width] duration-150"
                style={{
                  width: `${zoom * 100}%`,
                  maxWidth: `${420 * zoom}px`,
                }}
              >
                <Image
                  src="/img/Payment/SiSPaymentQr.png"
                  alt="Satyam International School UPI payment QR code"
                  width={848}
                  height={1220}
                  className="h-auto w-full rounded-lg bg-white shadow-md"
                  priority
                />
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
