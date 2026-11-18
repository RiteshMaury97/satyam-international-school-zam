"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { ChevronDown, X } from "lucide-react";
import {
  CAREERS_LINK,
  HEADER_CTA_LINKS,
  HOME_LINK,
  PARENT_REVIEWS_LINK,
  STUDENT_BENEFITS_LINK,
  NAVIGATION_MENUS,
} from "@/config/navigation";

function isActivePath(pathname: string, href: string) {
  return href === "/"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileDrawer({
  pathname,
  open,
  careersEnabled,
  triggerRef,
  onClose,
}: {
  pathname: string;
  open: boolean;
  careersEnabled: boolean;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        triggerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable.item(0);
      const last = focusable.item(focusable.length - 1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, open, triggerRef]);

  return (
    <>
      <button
        type="button"
        aria-label="Close navigation menu"
        aria-hidden={!open}
        tabIndex={open ? 0 : -1}
        disabled={!open}
        onClick={onClose}
        className={`fixed inset-0 z-[70] bg-[#101d49]/55 transition-opacity duration-200 motion-reduce:transition-none xl:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        ref={drawerRef}
        id="mobile-site-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-y-0 right-0 z-[80] flex h-dvh w-full max-w-[460px] flex-col border-l border-orange-100 bg-white shadow-2xl transition-transform duration-300 ease-out motion-reduce:transition-none xl:hidden ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-orange-100 px-5 py-4">
          <Link
            href="/"
            onClick={onClose}
            className="flex min-h-11 items-center gap-3 text-[#142456]"
          >
            <Image src="/sis-logo.png" alt="" width={42} height={42} />
            <span>
              <strong className="block text-sm font-extrabold">
                Satyam International School
              </strong>
              <small className="block text-xs text-slate-500">
                School navigation
              </small>
            </span>
          </Link>
          <button
            ref={closeRef}
            type="button"
            onClick={() => {
              onClose();
              triggerRef.current?.focus();
            }}
            className="grid size-11 place-items-center rounded-xl border border-slate-200 text-[#142456] hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600"
            aria-label="Close navigation menu"
          >
            <X size={21} aria-hidden="true" />
          </button>
        </div>
        <nav
          aria-label="Main navigation"
          className="min-h-0 flex-1 overflow-y-auto px-4 py-4"
        >
          <Link
            href={HOME_LINK.href}
            onClick={onClose}
            aria-current={isActivePath(pathname, HOME_LINK.href) ? "page" : undefined}
            className="flex min-h-12 items-center rounded-xl px-3 text-sm font-bold text-[#142456] hover:bg-orange-50"
          >
            {HOME_LINK.label}
          </Link>
          <Link
            href={STUDENT_BENEFITS_LINK.href}
            onClick={onClose}
            aria-current={isActivePath(pathname, STUDENT_BENEFITS_LINK.href) ? "page" : undefined}
            className={`my-1 flex min-h-12 items-center rounded-xl px-3 text-sm font-extrabold ${isActivePath(pathname, STUDENT_BENEFITS_LINK.href) ? "bg-orange-50 text-orange-800" : "text-[#142456] hover:bg-orange-50"}`}
          >
            {STUDENT_BENEFITS_LINK.label}
          </Link>
          <Link
            href={PARENT_REVIEWS_LINK.href}
            onClick={onClose}
            aria-current={isActivePath(pathname, PARENT_REVIEWS_LINK.href) ? "page" : undefined}
            className={`my-1 flex min-h-12 items-center rounded-xl px-3 text-sm font-extrabold ${isActivePath(pathname, PARENT_REVIEWS_LINK.href) ? "bg-orange-50 text-orange-800" : "text-[#142456] hover:bg-orange-50"}`}
          >
            {PARENT_REVIEWS_LINK.label}
          </Link>
          {NAVIGATION_MENUS.map((menu) => {
            const active = menu.columns.some((column) =>
              column.links.some((item) => isActivePath(pathname, item.href)),
            );
            const openSection = expanded === menu.id;
            return (
              <section key={menu.id} className="border-b border-slate-100">
                <button
                  type="button"
                  aria-expanded={openSection}
                  aria-controls={`mobile-${menu.id}-links`}
                  onClick={() => setExpanded(openSection ? null : menu.id)}
                  className={`flex min-h-12 w-full items-center justify-between rounded-xl px-3 text-left text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 ${active ? "text-orange-800" : "text-[#142456]"}`}
                >
                  {menu.label}
                  <ChevronDown
                    size={17}
                    aria-hidden="true"
                    className={`transition-transform motion-reduce:transition-none ${openSection ? "rotate-180" : ""}`}
                  />
                </button>
                {openSection && (
                  <div id={`mobile-${menu.id}-links`} className="pb-3 pl-3">
                    {menu.columns.map((column) => (
                      <div key={column.title} className="pb-2">
                        <h3 className="px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-orange-700">
                          {column.title}
                        </h3>
                        {column.links.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={onClose}
                            aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
                            className={`flex min-h-11 flex-col justify-center rounded-lg px-3 py-1 text-sm ${isActivePath(pathname, item.href) ? "bg-orange-50 font-bold text-orange-800" : "text-[#142456] hover:bg-slate-50"}`}
                          >
                            <span>{item.label}</span>
                            <span className="line-clamp-1 text-xs font-normal text-slate-500">
                              {item.description}
                            </span>
                          </Link>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
          {careersEnabled && (
            <Link
              href={CAREERS_LINK.href}
              onClick={onClose}
              aria-current={isActivePath(pathname, CAREERS_LINK.href) ? "page" : undefined}
              className="flex min-h-12 items-center rounded-xl px-3 text-sm font-bold text-[#142456] hover:bg-orange-50"
            >
              {CAREERS_LINK.label}
            </Link>
          )}
        </nav>
        <div className="grid grid-cols-2 gap-3 border-t border-orange-100 bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Link
            href={HEADER_CTA_LINKS.apply.href}
            onClick={onClose}
            className="flex min-h-12 items-center justify-center rounded-xl bg-[#e85a00] px-3 text-center text-sm font-extrabold text-white hover:bg-[#c94d00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142456]"
          >
            {HEADER_CTA_LINKS.apply.label}
          </Link>
          <Link
            href={HEADER_CTA_LINKS.fees.href}
            onClick={onClose}
            className="flex min-h-12 items-center justify-center rounded-xl border border-orange-500 px-3 text-center text-sm font-extrabold text-orange-700 hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142456]"
          >
            {HEADER_CTA_LINKS.fees.label}
          </Link>
        </div>
      </aside>
    </>
  );
}
