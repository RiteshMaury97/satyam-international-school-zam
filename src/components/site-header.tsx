"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  CaretDown,
  EnvelopeSimple,
  List,
  PhoneCall,
  SignIn,
  X,
} from "@phosphor-icons/react/dist/ssr";

type MenuGroup = {
  title?: string;
  links: readonly (readonly [string, string])[];
};

const aboutGroups: MenuGroup[] = [
  {
    links: [
      ["About School", "/about/about-school"],
      ["Director's Desk", "/about/directors-desk"],
      ["General Instruction", "/about/general-instruction"],
      ["Principal's Desk", "/about/principal-desk"],
      ["Student Leadership", "/about/student-leadership"],
      ["Special Features", "/about/special-features"],
    ],
  },
];

const schoolInfoGroups: MenuGroup[] = [
  {
    title: "Academics & Admission",
    links: [
      ["Admission Procedure", "/school-info/admission-procedure"],
      ["Academic System", "/school-info/academic-system"],
      ["CBSE Model Papers", "/student/model-papers"],
      ["Co-Curricular Activities", "/school-info/co-curricular-activities"],
      ["Mode of Admission", "/school-info/mode-of-admission"],
      ["School Uniform", "/school-info/school-uniform"],
    ],
  },
  {
    title: "Campus & Facilities",
    links: [["Transport Facility", "/school-info/transport-facility"]],
  },
  {
    title: "Achievements & Recognition",
    links: [["School Awards", "/school-info/school-awards"]],
  },
  {
    title: "Fees & Payments",
    links: [["Fee Structure", "/fee-structure"]],
  },
  {
    title: "Assessment & Timetable",
    links: [
      ["Class Time Table", "/timetable"],
      ["Exam Time Table", "/exam-timetable"],
      ["Model Paper", "/school-info/model-paper"],
      ["CBSE Sample Papers", "/school-info/cbse-sample-papers"],
    ],
  },
  {
    title: "Administration",
    links: [
      ["Academic Calendar", "/school-info/academic-calendar"],
      ["School Notices", "/notices"],
      ["CBSE Notice Board", "/cbse-notices"],
      ["Important CBSE Links", "/school-info/cbse-links"],
      ["Teachers", "/teachers"],
    ],
  },
  {
    title: "SIS Syllabus",
    links: [["SIS Syllabus 2025-26", "/school-info/sis-syllabus-2025-26"]],
  },
  {
    title: "CBSE Curriculum",
    links: [
      ["CBSE Curriculum", "/school-info/cbse-curriculum"],
      ["SIS Syllabus", "/school-info/cbse-syllabus"],
    ],
  },
];

const contactGroups: MenuGroup[] = [
  {
    links: [
      ["Contact Us", "/contact/contact-us"],
      ["Enquiry", "/contact/enquiry"],
      ["Parent Complaint Box", "/contact/parent-complaint-box"],
      ["Student Complaint Box", "/contact/students-complaint-box"],
    ],
  },
];

const directLinks = [
  ["Online Admission Form", "/online-admission-form"],
  ["SIS Memories", "/sis-memories"],
  ["Mandatory Public Disclosure", "/mandatory-public-disclosure"],
] as const;
const feePaymentLink = ["Fee Payment", "/fee-payment"] as const;
const careersLink = ["Careers", "/careers"] as const;

const navLinkClass =
  "inline-flex min-h-11 items-center whitespace-nowrap rounded-xl px-2.5 py-2 text-sm font-semibold text-nav-text transition-colors hover:bg-nav-hover-bg hover:text-nav-hover-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-sky sm:text-[15px] 2xl:px-3";
const dropdownLinkClass =
  "block rounded-lg px-3 py-2 text-sm leading-5 text-nav-text transition-colors hover:bg-nav-hover-bg hover:text-nav-hover-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-sky";

function isActivePath(pathname: string, href: string): boolean {
  return href === "/"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function DropdownMenu({
  id,
  label,
  groups,
  open,
  onToggle,
  pathname,
  mobile = false,
  onNavigate,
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
  const active = groups.some((group) =>
    group.links.some(([, href]) => isActivePath(pathname, href)),
  );

  return (
    <div className={mobile ? "w-full" : "relative"}>
      <button
        type="button"
        className={`${mobile ? "flex w-full justify-between rounded-lg px-3 py-3 text-left text-base" : navLinkClass} ${active ? "bg-nav-hover-bg text-nav-active-text" : ""}`}
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        onClick={onToggle}
      >
        {label}
        <CaretDown
          size={15}
          aria-hidden="true"
          className={`ml-2 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id={`${id}-menu`}
        inert={!open}
        className={`${
          mobile
            ? `grid transition-[grid-template-rows,opacity] duration-200 ${open ? "mt-1 grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"}`
            : `absolute left-0 top-full z-50 mt-2 min-w-[240px] rounded-2xl border border-border bg-white p-2 shadow-lg transition-[opacity,transform,visibility] duration-200 ${open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"}`
        }`}
      >
        <div
          className={
            mobile
              ? "min-h-0 overflow-hidden pl-3"
              : groups.length > 1
                ? "grid min-w-[660px] grid-cols-3 gap-5 p-3"
                : "grid gap-1"
          }
        >
          {groups.map((group, index) => (
            <section
              key={group.title ?? index}
              className={mobile ? "pb-2" : "min-w-0"}
            >
              {group.title && (
                <h3 className="mb-1 px-3 py-2 text-xs font-bold uppercase tracking-wide text-brand-french">
                  {group.title}
                </h3>
              )}
              <div className="grid gap-1">
                {group.links.map(([linkLabel, href]) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={onNavigate}
                    aria-current={
                      isActivePath(pathname, href) ? "page" : undefined
                    }
                    className={`${dropdownLinkClass} ${isActivePath(pathname, href) ? "bg-nav-hover-bg font-semibold text-nav-active-text" : ""}`}
                  >
                    {linkLabel}
                  </Link>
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
  const mobileDrawerRef = useRef<HTMLElement>(null);
  const mobileDrawerCloseRef = useRef<HTMLButtonElement>(null);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    mobileDrawerCloseRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
        mobileMenuButtonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !mobileDrawerRef.current) return;
      const focusable = mobileDrawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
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

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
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
    <header
      ref={headerRef}
      className="relative z-40 border-b border-slate-200 bg-nav-bg text-nav-text shadow-[0_8px_24px_-20px_rgba(15,23,42,0.45)]"
    >
      <div className="bg-[#142456] text-white">
        <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-1.5 sm:justify-between sm:px-6 lg:px-8">
          <Link
            href="/admin/login"
            onClick={closeMenus}
            className="inline-flex min-h-8 items-center gap-2 rounded-lg px-2 text-sm font-bold text-orange-300 transition hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-200"
          >
            <SignIn size={18} aria-hidden="true" />
            Staff Login
          </Link>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm font-medium tracking-wide sm:justify-end sm:gap-x-4">
            <span>
              <span className="text-white/70">CBSE Affiliation</span>{" "}
              <strong className="ml-1 text-white">2134306</strong>
            </span>
            <span
              className="hidden h-4 w-px bg-white/30 md:block"
              aria-hidden="true"
            />
            <span>
              <span className="text-white/70">School Code</span>{" "}
              <strong className="ml-1 text-white">72252</strong>
            </span>
            <span
              className="hidden h-4 w-px bg-white/30 md:block"
              aria-hidden="true"
            />
            <span>
              <span className="text-white/70">UDISE</span>{" "}
              <strong className="ml-1 text-white">09651113316</strong>
            </span>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1520px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={closeMenus}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl text-inherit no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-sky"
          aria-label="Satyam International School home"
        >
          <Image
            src="/sis-logo.png"
            alt=""
            width={48}
            height={48}
            className="size-10 shrink-0 rounded-full object-contain sm:size-14"
            priority
          />
          <span className="min-w-0">
            <strong className="block max-w-full truncate whitespace-nowrap text-[12px] font-bold leading-tight tracking-tight text-nav-text min-[400px]:text-sm sm:text-xl">
              Satyam International School
            </strong>
            <small className="mt-1 block text-[11px] font-medium tracking-wide text-text-muted sm:text-sm">
              Lodipur Zamania Ghazipur, (U.P.) 232329
            </small>
            <span className="mt-1 hidden text-xs font-medium text-brand-action sm:block">
              Affiliated to CBSE(10+2), New Delhi
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <a
            href="tel:+919125884343"
            className="hidden items-center gap-2 rounded-xl border border-input-border px-3 py-2 text-nav-text transition hover:border-input-hover-border hover:bg-nav-hover-bg md:inline-flex"
          >
            <PhoneCall
              size={18}
              aria-hidden="true"
              className="text-brand-action"
            />
            <span className="text-left">
              <span className="block text-[11px] font-medium text-text-muted">
                Call the school
              </span>
              <span className="block text-sm font-semibold">
                +91 91258 84343
              </span>
            </span>
          </a>
          <a
            href="mailto:sischoolzam@gmail.com"
            className="hidden items-center gap-2 rounded-xl border border-input-border px-3 py-2 text-nav-text transition hover:border-input-hover-border hover:bg-nav-hover-bg lg:inline-flex"
          >
            <EnvelopeSimple
              size={18}
              aria-hidden="true"
              className="text-brand-action"
            />
            <span className="text-left">
              <span className="block text-[11px] font-medium text-text-muted">
                Email the school
              </span>
              <span className="block text-sm font-semibold">
                sischoolzam@gmail.com
              </span>
            </span>
          </a>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-xl border border-input-border bg-nav-bg text-nav-text shadow-sm transition hover:border-input-hover-border hover:bg-nav-hover-bg 2xl:hidden sm:size-10"
            aria-label={
              mobileOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={mobileOpen}
            aria-controls="mobile-site-navigation"
            ref={mobileMenuButtonRef}
            onClick={() => {
              setMobileOpen((value) => !value);
              setOpenMenu(null);
            }}
          >
            {mobileOpen ? (
              <X size={21} aria-hidden="true" />
            ) : (
              <List size={22} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <nav
        aria-label="Main navigation"
        className="mx-auto hidden max-w-[1520px] items-center justify-between gap-1 border-t border-card-border px-4 py-2 sm:px-6 lg:px-8 2xl:flex"
      >
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className={`${navLinkClass} ${pathname === "/" ? "bg-nav-hover-bg text-nav-active-text" : ""}`}
        >
          Home
        </Link>
        <DropdownMenu
          key="about"
          id="about"
          label="About Us"
          groups={aboutGroups}
          open={openMenu === "about"}
          onToggle={() =>
            setOpenMenu((current) => (current === "about" ? null : "about"))
          }
          pathname={pathname}
          onNavigate={closeMenus}
        />
        {directLinks.slice(0, 2).map(([label, href]) => (
          <Link
            key={href}
            href={href}
            aria-current={isActivePath(pathname, href) ? "page" : undefined}
            className={`${navLinkClass} ${isActivePath(pathname, href) ? "bg-nav-hover-bg text-nav-active-text" : ""}`}
          >
            {label}
          </Link>
        ))}
        <Link
          href={feePaymentLink[1]}
          aria-current={
            isActivePath(pathname, feePaymentLink[1]) ? "page" : undefined
          }
          className={`${navLinkClass} ${isActivePath(pathname, feePaymentLink[1]) ? "bg-nav-hover-bg text-nav-active-text" : ""}`}
        >
          {feePaymentLink[0]}
        </Link>
        <DropdownMenu
          key="school-info"
          id="school-info"
          label="School Info"
          groups={schoolInfoGroups}
          open={openMenu === "school-info"}
          onToggle={() =>
            setOpenMenu((current) =>
              current === "school-info" ? null : "school-info",
            )
          }
          pathname={pathname}
          onNavigate={closeMenus}
        />
        <Link
          href={directLinks[2][1]}
          aria-current={
            isActivePath(pathname, directLinks[2][1]) ? "page" : undefined
          }
          className={`${navLinkClass} ${isActivePath(pathname, directLinks[2][1]) ? "bg-nav-hover-bg text-nav-active-text" : ""}`}
        >
          {directLinks[2][0]}
        </Link>
        <Link
          href={careersLink[1]}
          aria-current={
            isActivePath(pathname, careersLink[1]) ? "page" : undefined
          }
          className={`${navLinkClass} ${isActivePath(pathname, careersLink[1]) ? "bg-nav-hover-bg text-nav-active-text" : ""}`}
        >
          {careersLink[0]}
        </Link>
        <DropdownMenu
          key="contact"
          id="contact"
          label="Contact"
          groups={contactGroups}
          open={openMenu === "contact"}
          onToggle={() =>
            setOpenMenu((current) => (current === "contact" ? null : "contact"))
          }
          pathname={pathname}
          onNavigate={closeMenus}
        />
        <Link
          href="/login"
          onClick={closeMenus}
          aria-current={isActivePath(pathname, "/login") ? "page" : undefined}
          className={`${navLinkClass} ${isActivePath(pathname, "/login") ? "bg-nav-hover-bg text-nav-active-text" : ""}`}
        >
          <SignIn size={16} aria-hidden="true" className="mr-1.5" />
          Login
        </Link>
      </nav>

      <button
        type="button"
        aria-label="Close navigation menu"
        tabIndex={mobileOpen ? 0 : -1}
        disabled={!mobileOpen}
        onClick={closeMenus}
        className={`fixed inset-0 z-50 bg-brand-deep/50 transition-opacity duration-300 2xl:hidden ${mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <aside
        ref={mobileDrawerRef}
        id="mobile-site-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Site navigation"
        className={`fixed inset-y-0 right-0 z-[60] flex h-dvh w-[min(88vw,400px)] flex-col rounded-l-3xl border-l border-border bg-nav-bg shadow-2xl transition-transform duration-300 ease-out 2xl:hidden ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}
        inert={!mobileOpen}
      >
        <div className="flex items-center justify-between border-b border-border bg-background-secondary px-5 py-5">
          <div className="flex items-center gap-3">
            <Image
              src="/sis-logo.png"
              alt=""
              width={42}
              height={42}
              className="size-10 rounded-full object-contain"
            />
            <span>
              <strong className="block text-sm font-bold text-brand-deep">
                Satyam International
              </strong>
              <small className="mt-1 block text-xs text-text-muted">
                School navigation
              </small>
            </span>
          </div>
          <button
            ref={mobileDrawerCloseRef}
            type="button"
            onClick={closeMenus}
            className="grid size-10 place-items-center rounded-xl border border-border text-nav-text transition hover:bg-nav-hover-bg"
            aria-label="Close navigation menu"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <nav
          aria-label="Mobile navigation"
          className="grid min-h-0 flex-1 content-start gap-1 overflow-y-auto px-4 py-5"
        >
          <Link
            href="/"
            onClick={closeMenus}
            className={`${dropdownLinkClass} ${pathname === "/" ? "bg-nav-hover-bg font-semibold text-nav-active-text" : ""}`}
          >
            Home
          </Link>
          <DropdownMenu
            id="mobile-about"
            label="About Us"
            groups={aboutGroups}
            open={openMenu === "mobile-about"}
            onToggle={() =>
              setOpenMenu((current) =>
                current === "mobile-about" ? null : "mobile-about",
              )
            }
            pathname={pathname}
            mobile
            onNavigate={closeMenus}
          />
          {directLinks.slice(0, 2).map(([label, href]) => (
            <Link
              key={href}
              href={href}
              onClick={closeMenus}
              aria-current={isActivePath(pathname, href) ? "page" : undefined}
              className={`${dropdownLinkClass} ${isActivePath(pathname, href) ? "bg-nav-hover-bg font-semibold text-nav-active-text" : ""}`}
            >
              {label}
            </Link>
          ))}
          <Link
            href={feePaymentLink[1]}
            onClick={closeMenus}
            aria-current={
              isActivePath(pathname, feePaymentLink[1]) ? "page" : undefined
            }
            className={`${dropdownLinkClass} ${isActivePath(pathname, feePaymentLink[1]) ? "bg-nav-hover-bg font-semibold text-nav-active-text" : ""}`}
          >
            {feePaymentLink[0]}
          </Link>
          <DropdownMenu
            id="mobile-school-info"
            label="School Info"
            groups={schoolInfoGroups}
            open={openMenu === "mobile-school-info"}
            onToggle={() =>
              setOpenMenu((current) =>
                current === "mobile-school-info" ? null : "mobile-school-info",
              )
            }
            pathname={pathname}
            mobile
            onNavigate={closeMenus}
          />
          <Link
            href={directLinks[2][1]}
            onClick={closeMenus}
            aria-current={
              isActivePath(pathname, directLinks[2][1]) ? "page" : undefined
            }
            className={`${dropdownLinkClass} ${isActivePath(pathname, directLinks[2][1]) ? "bg-nav-hover-bg font-semibold text-nav-active-text" : ""}`}
          >
            {directLinks[2][0]}
          </Link>
          <Link
            href={careersLink[1]}
            onClick={closeMenus}
            aria-current={
              isActivePath(pathname, careersLink[1]) ? "page" : undefined
            }
            className={`${dropdownLinkClass} ${isActivePath(pathname, careersLink[1]) ? "bg-nav-hover-bg font-semibold text-nav-active-text" : ""}`}
          >
            {careersLink[0]}
          </Link>
          <DropdownMenu
            id="mobile-contact"
            label="Contact"
            groups={contactGroups}
            open={openMenu === "mobile-contact"}
            onToggle={() =>
              setOpenMenu((current) =>
                current === "mobile-contact" ? null : "mobile-contact",
              )
            }
            pathname={pathname}
            mobile
            onNavigate={closeMenus}
          />
          <Link
            href="/login"
            onClick={closeMenus}
            aria-current={isActivePath(pathname, "/login") ? "page" : undefined}
            className={`${dropdownLinkClass} ${isActivePath(pathname, "/login") ? "bg-nav-hover-bg font-semibold text-nav-active-text" : ""}`}
          >
            <SignIn size={16} aria-hidden="true" className="mr-2 inline" />
            Login
          </Link>
        </nav>
        <div className="grid gap-2 border-t border-border bg-background-secondary p-4">
          <Link
            href="/admin/login"
            onClick={closeMenus}
            className="btn btn-outline min-h-11 w-full justify-center"
          >
            <SignIn size={17} aria-hidden="true" />
            Staff Login
          </Link>
          <Link
            href="/online-admission-form"
            onClick={closeMenus}
            className="btn btn-primary min-h-11 w-full justify-center"
          >
            Online Admission Form
          </Link>
        </div>
      </aside>
    </header>
  );
}
