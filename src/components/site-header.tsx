"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CaretDown, List, SignIn, X } from "@phosphor-icons/react/dist/ssr";
import { ThemeToggle } from "@/components/theme-toggle";

type MenuGroup = { title?: string; links: readonly (readonly [string, string])[] };

const aboutGroups: MenuGroup[] = [{ links: [
  ["About School", "/about/about-school"], ["Director's Desk", "/about/directors-desk"],
  ["General Instruction", "/about/general-instruction"], ["Principal's Desk", "/about/principal-desk"],
  ["Special Features", "/about/special-features"]
] }];

const schoolInfoGroups: MenuGroup[] = [
  { title: "Academics & Admission", links: [["Admission Procedure", "/school-info/admission-procedure"], ["Academic System", "/school-info/academic-system"], ["Co-Curricular Activities", "/school-info/co-curricular-activities"], ["Mode of Admission", "/school-info/mode-of-admission"], ["School Uniform", "/school-info/school-uniform"]] },
  { title: "Assessment & Timetable", links: [["Class Time Table", "/school-info/class-time-table"], ["Model Paper", "/school-info/model-paper"], ["Annual Exam Time Table", "/school-info/annual-exam-time-table"], ["Half Yearly Time Table", "/school-info/half-yearly-time-table"]] },
  { title: "Administration", links: [["Staff Detail", "/school-info/staff-detail"]] },
  { title: "SIS Syllabus", links: [["SIS Syllabus 2025-26", "/school-info/sis-syllabus-2025-26"], ["SIS Syllabus 2024-25", "/school-info/sis-syllabus-2024-25"], ["SIS Syllabus 2023-24", "/school-info/sis-syllabus-2023-24"], ["SIS Syllabus 2022-23", "/school-info/sis-syllabus-2022-23"]] },
  { title: "CBSE Curriculum", links: [["CBSE Class 9 Curriculum", "/school-info/cbse-class-9-curriculum"], ["CBSE Class 10 Curriculum", "/school-info/cbse-class-10-curriculum"]] }
];

const contactGroups: MenuGroup[] = [{ links: [
  ["Contact Us", "/contact/contact-us"], ["Enquiry", "/contact/enquiry"],
  ["Parent Complaint Box", "/contact/parent-complaint-box"], ["Student Complaint Box", "/contact/students-complaint-box"]
] }];

const directLinks = [
  ["Online Admission Form", "/online-admission-form"], ["SIS Memories", "/sis-memories"],
  ["Mandatory Public Disclosure", "/mandatory-public-disclosure"]
] as const;

const navLinkClass = "inline-flex min-h-10 items-center rounded-lg px-3 py-2 text-sm font-semibold text-brand-deep transition-colors hover:bg-brand-cyan hover:text-brand-action focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-sky";
const dropdownLinkClass = "block rounded-lg px-3 py-2 text-sm leading-5 text-text-secondary transition-colors hover:bg-brand-cyan hover:text-brand-french focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-sky";

function isActivePath(pathname: string, href: string): boolean {
  return href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function DropdownMenu({
  id, label, groups, open, onToggle, pathname, mobile = false, onNavigate
}: {
  id: string;
  label: string;
  groups: readonly MenuGroup[];
  open: boolean;
  onToggle: () => void;
  pathname: string;
  mobile?: boolean;
  onNavigate: () => void;
}) {
  const active = groups.some((group) => group.links.some(([, href]) => isActivePath(pathname, href)));

  return (
    <div className={mobile ? "w-full" : "relative"}>
      <button
        type="button"
        className={`${mobile ? "flex w-full justify-between rounded-lg px-3 py-3 text-left text-sm" : navLinkClass} ${active ? "bg-brand-cyan text-brand-action" : ""}`}
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        onClick={onToggle}
      >
        {label}<CaretDown size={15} aria-hidden="true" className={`ml-2 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <div
        id={`${id}-menu`}
        inert={!open}
        className={`${mobile
          ? `grid transition-[grid-template-rows,opacity] duration-200 ${open ? "mt-1 grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"}`
          : `absolute left-0 top-full z-50 mt-2 min-w-[240px] rounded-2xl border border-border bg-white p-2 shadow-lg transition-[opacity,transform,visibility] duration-200 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`
        }`}
      >
        <div className={mobile ? "min-h-0 overflow-hidden pl-3" : groups.length > 1 ? "grid min-w-[660px] grid-cols-3 gap-5 p-3" : "grid gap-1"}>
          {groups.map((group, index) => (
            <section key={group.title ?? index} className={mobile ? "pb-2" : "min-w-0"}>
              {group.title && <h3 className="mb-1 px-3 py-2 text-xs font-bold uppercase tracking-wide text-brand-french">{group.title}</h3>}
              <div className="grid gap-1">
                {group.links.map(([linkLabel, href]) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    aria-current={isActivePath(pathname, href) ? "page" : undefined}
                    className={`${dropdownLinkClass} ${isActivePath(pathname, href) ? "bg-background-tertiary font-semibold text-brand-french" : ""}`}
                  >{linkLabel}</Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  function closeMenus() {
    setOpenMenu(null);
    setMobileOpen(false);
  }

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-border bg-white/95 text-brand-deep shadow-sm backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 py-3 max-[360px]:gap-1 max-[360px]:px-2 sm:gap-3 sm:px-6 lg:px-8">
        <Link href="/" onClick={closeMenus} className="flex min-w-0 items-center gap-2 rounded-lg text-inherit no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-sky max-[360px]:gap-1 sm:gap-3" aria-label="Satyam International School home">
          <Image src="/sis-logo.png" alt="" width={48} height={48} className="size-11 shrink-0 rounded-full object-contain max-[360px]:size-9" priority />
        <span className="min-w-0">
            <strong className="block whitespace-nowrap text-xs font-bold leading-tight min-[400px]:text-sm sm:text-base">Satyam International School</strong>
            <small className="mt-1 block text-[10px] text-text-muted min-[400px]:text-xs">Lodipur, Zamania</small>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2 max-[360px]:gap-1 sm:gap-3">
          <ThemeToggle />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-lg border border-border text-brand-deep transition-colors hover:bg-brand-cyan xl:hidden"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-navigation"
            onClick={() => { setMobileOpen((value) => !value); setOpenMenu(null); }}
          >{mobileOpen ? <X size={21} aria-hidden="true" /> : <List size={22} aria-hidden="true" />}</button>
        </div>
      </div>

      <nav aria-label="Main navigation" className="mx-auto hidden max-w-[1440px] items-center justify-between gap-1 border-t border-border/70 px-4 py-2 sm:px-6 lg:px-8 xl:flex">
        <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className={`${navLinkClass} ${pathname === "/" ? "bg-background-tertiary text-brand-action" : ""}`}>Home</Link>
        <DropdownMenu key="about" id="about" label="About Us" groups={aboutGroups} open={openMenu === "about"} onToggle={() => setOpenMenu((current) => current === "about" ? null : "about")} pathname={pathname} onNavigate={closeMenus} />
        {directLinks.slice(0, 2).map(([label, href]) => (
          <Link key={href} href={href} aria-current={isActivePath(pathname, href) ? "page" : undefined} className={`${navLinkClass} ${isActivePath(pathname, href) ? "bg-background-tertiary text-brand-action" : ""}`}>{label}</Link>
        ))}
        <DropdownMenu key="school-info" id="school-info" label="School Info" groups={schoolInfoGroups} open={openMenu === "school-info"} onToggle={() => setOpenMenu((current) => current === "school-info" ? null : "school-info")} pathname={pathname} onNavigate={closeMenus} />
        <Link href={directLinks[2][1]} aria-current={isActivePath(pathname, directLinks[2][1]) ? "page" : undefined} className={`${navLinkClass} ${isActivePath(pathname, directLinks[2][1]) ? "bg-background-tertiary text-brand-action" : ""}`}>{directLinks[2][0]}</Link>
        <DropdownMenu key="contact" id="contact" label="Contact" groups={contactGroups} open={openMenu === "contact"} onToggle={() => setOpenMenu((current) => current === "contact" ? null : "contact")} pathname={pathname} onNavigate={closeMenus} />
        <Link href="/admin/login" onClick={closeMenus} aria-current={isActivePath(pathname, "/admin/login") ? "page" : undefined} className={`${navLinkClass} ${isActivePath(pathname, "/admin/login") ? "bg-background-tertiary text-brand-action" : ""}`}><SignIn size={16} aria-hidden="true" className="mr-1.5" />Staff Login</Link>
      </nav>

      <div id="mobile-site-navigation" className={`absolute inset-x-0 top-full border-b border-border bg-white px-4 shadow-lg transition-[opacity,transform,visibility] duration-200 sm:px-6 xl:hidden ${mobileOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"}`} inert={!mobileOpen}>
        <nav aria-label="Mobile navigation" className="mx-auto grid max-h-[calc(100dvh-5rem)] max-w-2xl gap-1 overflow-y-auto py-3">
          <Link href="/" onClick={closeMenus} className={`${dropdownLinkClass} ${pathname === "/" ? "bg-background-tertiary font-semibold text-brand-french" : ""}`}>Home</Link>
          <DropdownMenu id="mobile-about" label="About Us" groups={aboutGroups} open={openMenu === "mobile-about"} onToggle={() => setOpenMenu((current) => current === "mobile-about" ? null : "mobile-about")} pathname={pathname} mobile onNavigate={closeMenus} />
          {directLinks.slice(0, 2).map(([label, href]) => (
            <Link key={href} href={href} onClick={closeMenus} aria-current={isActivePath(pathname, href) ? "page" : undefined} className={`${dropdownLinkClass} ${isActivePath(pathname, href) ? "bg-background-tertiary font-semibold text-brand-french" : ""}`}>{label}</Link>
          ))}
          <DropdownMenu id="mobile-school-info" label="School Info" groups={schoolInfoGroups} open={openMenu === "mobile-school-info"} onToggle={() => setOpenMenu((current) => current === "mobile-school-info" ? null : "mobile-school-info")} pathname={pathname} mobile onNavigate={closeMenus} />
          <Link href={directLinks[2][1]} onClick={closeMenus} aria-current={isActivePath(pathname, directLinks[2][1]) ? "page" : undefined} className={`${dropdownLinkClass} ${isActivePath(pathname, directLinks[2][1]) ? "bg-background-tertiary font-semibold text-brand-french" : ""}`}>{directLinks[2][0]}</Link>
          <DropdownMenu id="mobile-contact" label="Contact" groups={contactGroups} open={openMenu === "mobile-contact"} onToggle={() => setOpenMenu((current) => current === "mobile-contact" ? null : "mobile-contact")} pathname={pathname} mobile onNavigate={closeMenus} />
          <Link href="/admin/login" onClick={closeMenus} aria-current={isActivePath(pathname, "/admin/login") ? "page" : undefined} className={dropdownLinkClass}><SignIn size={16} aria-hidden="true" className="mr-2 inline" />Staff Login</Link>
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3 sm:hidden">
            <Link href="/online-admission-form" onClick={closeMenus} className="btn btn-primary col-span-2 min-h-10 px-2 text-xs">Start an application</Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
