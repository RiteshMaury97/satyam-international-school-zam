"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  Building2,
  ChevronDown,
  CreditCard,
  Database,
  GraduationCap,
  Mail,
  Menu as MenuIcon,
  Pencil,
  Phone,
  X,
} from "lucide-react";
import {
  CAREERS_LINK,
  HEADER_CTA_LINKS,
  HOME_LINK,
  PARENT_REVIEWS_LINK,
  STUDENT_BENEFITS_LINK,
  NAVIGATION_MENUS,
  SCHOOL_CONTACT,
} from "@/config/navigation";
import type { NavigationPromotionData } from "../types";
import { MegaMenu } from "./MegaMenu";
import { MobileDrawer } from "./MobileDrawer";

function isActivePath(pathname: string, href: string) {
  return href === "/"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

const fallbackPromotionData: NavigationPromotionData = {
  currentSession: null,
  admissionsOpen: false,
  campus: null,
  hasPublishedModelPapers: false,
  latestNotice: null,
  careersEnabled: true,
  hasOpenCareers: false,
};

export function HeaderClient() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastScrollYRef = useRef(0);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [promotionData, setPromotionData] = useState(fallbackPromotionData);
  const promotionsLoadedRef = useRef(false);

  useEffect(() => {
    if ((!openMenu && !mobileOpen) || promotionsLoadedRef.current) return;
    promotionsLoadedRef.current = true;
    void fetch("/api/navigation/promotions", { cache: "force-cache" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: NavigationPromotionData | null) => {
        if (data) setPromotionData(data);
      })
      .catch(() => {
        promotionsLoadedRef.current = false;
      });
  }, [mobileOpen, openMenu]);

  const closeMenus = useCallback(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
  }, []);

  useEffect(() => {
    closeMenus();
  }, [pathname, closeMenus]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      )
        closeMenus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [closeMenus]);

  useEffect(() => {
    function onScroll() {
      const next = window.scrollY;
      const previous = lastScrollYRef.current;
      setCompact(next > 36);
      if (next < 100 || next < previous - 4) setHidden(false);
      else if (next > previous + 4 && next > 160) setHidden(true);
      lastScrollYRef.current = next;
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function scheduleOpen(id: string) {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setOpenMenu(id);
    }, 150);
  }

  function scheduleClose() {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => setOpenMenu(null), 150);
  }

  function toggleMenu(id: string) {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setOpenMenu((current) => {
      return current === id ? null : id;
    });
  }

  function handleNavigationKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape") {
      if (openMenu) {
        event.preventDefault();
        const trigger = headerRef.current?.querySelector<HTMLElement>(
          `#${openMenu}-trigger`,
        );
        closeMenus();
        trigger?.focus();
      }
      return;
    }
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const triggers = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("[data-nav-trigger]"),
    );
    const index = triggers.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    triggers[(index + step + triggers.length) % triggers.length]?.focus();
  }

  return (
    <header
      ref={headerRef}
      onMouseEnter={() => {
        if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      }}
      onMouseLeave={scheduleClose}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          scheduleClose();
      }}
      onKeyDown={handleNavigationKeys}
      className={`sticky top-0 z-[60] border-b border-slate-200 bg-white/95 text-[#142456] shadow-[0_8px_30px_-25px_rgba(20,36,86,.7)] backdrop-blur-xl transition-transform duration-200 motion-reduce:transition-none ${hidden ? "-translate-y-full" : "translate-y-0"}`}
    >
      <div className="relative hidden overflow-hidden bg-[#10234f] text-white lg:block">
        <div aria-hidden="true" className="absolute -left-8 -top-8 h-24 w-36 -rotate-12 rounded-[45%] bg-[#ed570b]" />
        <div className="relative mx-auto flex max-w-[1520px] flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 py-2 lg:px-8 xl:justify-between">
          <div className="flex flex-wrap items-center justify-center divide-x divide-white/50 text-xs font-semibold text-white sm:text-sm">
            <span className="inline-flex shrink-0 items-center gap-2 px-2 first:pl-0"><GraduationCap size={21} className="shrink-0 text-orange-400" aria-hidden="true" /><span className="whitespace-nowrap">CBSE Affiliation <strong className="ml-1 font-extrabold text-white">2134306</strong></span></span>
            <span className="inline-flex shrink-0 items-center gap-2 px-2"><Building2 size={20} className="shrink-0 text-orange-400" aria-hidden="true" /><span className="whitespace-nowrap">School Code <strong className="ml-1 font-extrabold text-white">72252</strong></span></span>
            <span className="inline-flex shrink-0 items-center gap-2 px-2"><Database size={20} className="shrink-0 text-orange-400" aria-hidden="true" /><span className="whitespace-nowrap">UDISE <strong className="ml-1 font-extrabold text-white">09651113316</strong></span></span>
          </div>
          <div className="flex flex-wrap items-center justify-center rounded-full border border-orange-500 px-2 py-1 text-xs font-semibold sm:text-sm lg:gap-1 lg:px-3">
            <a href={SCHOOL_CONTACT.phoneHref} className="inline-flex items-center gap-2 rounded-full px-2 py-1 text-white/95 visited:text-white/95 hover:text-orange-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-300"><Phone size={17} className="text-orange-400" aria-hidden="true" /><span className="whitespace-nowrap">{SCHOOL_CONTACT.phoneLabel}</span></a>
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-white/50" />
            <a href={`mailto:${SCHOOL_CONTACT.email}`} className="inline-flex items-center gap-2 rounded-full px-2 py-1 text-white/95 visited:text-white/95 hover:text-orange-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-300"><Mail size={18} className="text-orange-400" aria-hidden="true" /><span className="whitespace-nowrap">{SCHOOL_CONTACT.email}</span></a>
          </div>
        </div>
      </div>

      <div
        className={`relative mx-auto flex max-w-[1520px] items-center justify-between gap-3 overflow-hidden px-4 transition-[padding] duration-200 motion-reduce:transition-none sm:px-6 lg:px-8 ${compact ? "py-2" : "py-4"}`}
      >
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 right-[14%] hidden h-32 w-[28%] rotate-[-12deg] rounded-[50%] bg-orange-50 lg:block" />
        <Link
          href="/"
          onClick={closeMenus}
          aria-label="Satyam International School home"
          className="relative z-10 flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 sm:gap-5"
        >
          <Image
            src="/sis-logo.png"
            alt=""
            width={76}
            height={76}
            priority
            className={`shrink-0 object-contain transition-[width,height] duration-200 motion-reduce:transition-none ${compact ? "size-12" : "size-14 sm:size-[76px]"}`}
          />
          <span className="min-w-0">
            <strong className="block truncate text-base font-extrabold leading-tight tracking-tight text-[#10234f] sm:text-2xl lg:text-4xl">
              Satyam International School
            </strong>
            <span className="mt-1 hidden text-sm font-semibold text-slate-600 sm:block lg:text-lg">Nurturing Knowledge <span className="text-orange-600">&bull;</span> Building Character</span>
          </span>
        </Link>

        <div className="relative z-10 flex shrink-0 items-center gap-2 sm:gap-3">
          <Link
            href={HEADER_CTA_LINKS.apply.href}
            className="hidden min-h-12 items-center justify-center gap-2 rounded-full bg-[#ed570b] px-5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#c94d00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142456] sm:inline-flex lg:px-7 lg:text-base"
          >
            <Pencil size={20} aria-hidden="true" />
            {HEADER_CTA_LINKS.apply.label}
          </Link>
          <Link
            href={HEADER_CTA_LINKS.fees.href}
            className="hidden min-h-12 items-center justify-center gap-2 rounded-full border-2 border-orange-500 bg-white px-5 text-sm font-extrabold text-orange-700 transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#142456] lg:inline-flex lg:px-7 lg:text-base"
          >
            <CreditCard size={21} aria-hidden="true" />
            {HEADER_CTA_LINKS.fees.label}
          </Link>
          <button
            type="button"
            className="grid size-11 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-[#142456] shadow-sm transition hover:border-orange-300 hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 xl:hidden"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-navigation"
            ref={mobileTriggerRef}
            onClick={() => {
              closeMenus();
              setMobileOpen((value) => !value);
            }}
          >
            {mobileOpen ? <X size={21} aria-hidden="true" /> : <MenuIcon size={21} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <nav
        aria-label="Main"
        className="mx-3 hidden max-w-[1520px] items-center justify-between gap-1 rounded-2xl border border-slate-100 border-b-[3px] border-b-orange-500 bg-white px-4 py-2 shadow-[0_12px_28px_-28px_rgba(16,35,79,.7)] sm:mx-6 sm:px-6 lg:mx-auto lg:px-8 xl:flex"
      >
        <Link
          href={HOME_LINK.href}
          data-nav-trigger
          aria-current={isActivePath(pathname, HOME_LINK.href) ? "page" : undefined}
          onClick={closeMenus}
          className={`flex min-h-11 items-center whitespace-nowrap rounded-xl px-3 text-sm font-bold transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 ${isActivePath(pathname, HOME_LINK.href) ? "bg-orange-50 text-orange-800" : "text-[#142456]"}`}
        >
          {HOME_LINK.label}
        </Link>
        {NAVIGATION_MENUS.map((menu) => {
          const active = menu.columns.some((column) =>
            column.links.some((item) => isActivePath(pathname, item.href)),
          );
          const isOpen = openMenu === menu.id;
          return (
            <button
              key={menu.id}
              id={`${menu.id}-trigger`}
              type="button"
              data-nav-trigger
              aria-expanded={isOpen}
              aria-controls={`${menu.id}-panel`}
              aria-haspopup="true"
              onPointerEnter={() => scheduleOpen(menu.id)}
              onFocus={() => {
                if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
              }}
              onClick={() => toggleMenu(menu.id)}
              className={`flex min-h-11 items-center whitespace-nowrap rounded-xl px-3 text-sm font-bold transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 ${active || isOpen ? "text-orange-800" : "text-[#142456]"}`}
            >
              {menu.label}
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`ml-1.5 transition-transform motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
              />
            </button>
          );
        })}
        <Link
          href={STUDENT_BENEFITS_LINK.href}
          data-nav-trigger
          aria-current={isActivePath(pathname, STUDENT_BENEFITS_LINK.href) ? "page" : undefined}
          onClick={closeMenus}
          className={`flex min-h-11 items-center whitespace-nowrap rounded-full bg-[#ed570b] px-4 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#c94d00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${isActivePath(pathname, STUDENT_BENEFITS_LINK.href) ? "ring-2 ring-orange-300 ring-offset-2" : ""}`}
        >
          {STUDENT_BENEFITS_LINK.label}
        </Link>
        <Link
          href={PARENT_REVIEWS_LINK.href}
          data-nav-trigger
          aria-current={isActivePath(pathname, PARENT_REVIEWS_LINK.href) ? "page" : undefined}
          onClick={closeMenus}
          className={`flex min-h-11 items-center whitespace-nowrap rounded-full border border-[#ed570b] px-4 text-sm font-extrabold text-[#142456] transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${isActivePath(pathname, PARENT_REVIEWS_LINK.href) ? "bg-orange-50 ring-2 ring-orange-300 ring-offset-2" : ""}`}
        >
          {PARENT_REVIEWS_LINK.label}
        </Link>
        {promotionData.careersEnabled && (
          <Link
            href={CAREERS_LINK.href}
            data-nav-trigger
            aria-current={isActivePath(pathname, CAREERS_LINK.href) ? "page" : undefined}
            onClick={closeMenus}
            className={`flex min-h-11 items-center whitespace-nowrap rounded-xl px-3 text-sm font-bold transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600 ${isActivePath(pathname, CAREERS_LINK.href) ? "bg-orange-50 text-orange-800" : "text-[#142456]"}`}
          >
            {CAREERS_LINK.label}
          </Link>
        )}
      </nav>

      {NAVIGATION_MENUS.map((menu) => (
        <MegaMenu
          key={menu.id}
          menu={menu}
          open={openMenu === menu.id}
          pathname={pathname}
          promotionData={promotionData}
          onNavigate={closeMenus}
        />
      ))}

      <MobileDrawer
        pathname={pathname}
        open={mobileOpen}
        careersEnabled={promotionData.careersEnabled}
        triggerRef={mobileTriggerRef}
        onClose={closeMenus}
      />
    </header>
  );
}
