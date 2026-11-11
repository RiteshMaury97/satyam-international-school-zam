"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Buildings,
  ClipboardText,
  EnvelopeSimple,
  GraduationCap,
  Handshake,
  Headset,
  House,
  MagnifyingGlass,
  ShieldCheck,
  UsersThree,
} from "@phosphor-icons/react";
import type { SiteMapSection } from "@/lib/site-map-sections";

const groups = [
  { title: "All Pages", icon: ClipboardText },
  { title: "Explore the School", icon: House },
  { title: "About Us", icon: BookOpen },
  { title: "Leadership", icon: UsersThree },
  { title: "School Information", icon: GraduationCap },
  { title: "Our Partners", icon: Handshake },
  { title: "Contact & Support", icon: Headset },
  { title: "Policies", icon: ShieldCheck },
];

const sectionIcons = [
  House,
  BookOpen,
  UsersThree,
  Buildings,
  Handshake,
  EnvelopeSimple,
  ShieldCheck,
];

const pageDescriptions: Record<string, string> = {
  "/": "Visit the school’s homepage and discover its activities, news and key information.",
  "/online-admission-form":
    "Apply for admission from Nursery to Class XII with a simple and secure online form.",
  "/sis-memories":
    "Explore photographs, events and memorable moments from school life.",
  "/notices":
    "View the latest announcements, circulars and important notices from the school.",
  "/mandatory-public-disclosure":
    "Access statutory information, infrastructure details and mandatory documents.",
  "/school-info/academic-calendar":
    "Check the academic year schedule, key events, examinations and holiday list.",
  "/privacy-policy":
    "Details on how we collect, use and protect your information.",
};

function describe(label: string, href: string, section: string) {
  if (pageDescriptions[href]) return pageDescriptions[href];
  const clean = label.replace(/[’']/g, "");
  if (section === "Leadership")
    return `Read the ${clean} message and learn about the school’s vision and work.`;
  if (section === "Contact & Support")
    return `Get in touch with the school about ${clean.toLowerCase()}.`;
  if (section === "Our Partners")
    return `Learn about ${clean} and its partnership with the school.`;
  if (section === "School Information")
    return `Find information, guidance and resources about ${clean.toLowerCase()}.`;
  return `Learn about ${clean.toLowerCase()}, the school and its community.`;
}

export default function SiteMapDirectory({
  sections,
}: {
  sections: SiteMapSection[];
}) {
  const [activeGroup, setActiveGroup] = useState("All Pages");
  const [query, setQuery] = useState("");
  const filteredSections = useMemo(
    () =>
      sections
        .filter(
          (section) =>
            activeGroup === "All Pages" || section.title === activeGroup,
        )
        .map((section) => ({
          ...section,
          links: section.links.filter((link) =>
            `${link.label} ${section.title} ${section.description} ${link.href}`
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
          ),
        }))
        .filter((section) => section.links.length),
    [activeGroup, query, sections],
  );
  const pageCount = sections.reduce(
    (total, section) => total + section.links.length,
    0,
  );

  return (
    <main
      id="main-content"
      className="relative isolate overflow-hidden bg-[#fffaf7] text-[#101d49]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[390px] bg-[radial-gradient(ellipse_at_12%_0%,#fff0df_0%,transparent_45%),radial-gradient(ellipse_at_100%_0%,#ffe4c7_0%,transparent_38%)]"
      />
      <div className="mx-auto max-w-[1600px] px-5 pb-16 pt-8 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="flex items-center gap-3 text-orange-700">
              <span className="grid size-11 place-items-center rounded-2xl bg-orange-100">
                <BookOpen size={25} weight="fill" />
              </span>
              <span className="text-sm font-extrabold uppercase tracking-[.14em]">
                Sitemap
              </span>
            </div>
            <h1 className="mb-0 mt-2 text-3xl font-black tracking-tight sm:text-5xl">
              All Website Pages
            </h1>
            <p className="mb-0 mt-2 max-w-2xl text-sm text-slate-600 sm:text-base">
              Explore every section of the Satyam International School website
              with a short description of each page.
            </p>
          </div>
          <label className="flex min-h-12 w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 shadow-sm focus-within:border-orange-400 focus-within:ring-4 focus-within:ring-orange-100 lg:max-w-[470px]">
            <MagnifyingGlass
              size={20}
              className="shrink-0 text-[#142456]"
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value.slice(0, 100))}
              maxLength={100}
              placeholder="Search a page (e.g. Admission, Uniform, Calendar...)"
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              aria-label="Search sitemap pages"
            />
          </label>
        </div>

        <nav
          aria-label="Sitemap categories"
          className="mt-7 flex gap-2 overflow-x-auto pb-2"
        >
          {groups.map(({ title, icon: Icon }) => {
            const selected = activeGroup === title;
            return (
              <button
                key={title}
                type="button"
                onClick={() => setActiveGroup(title)}
                aria-pressed={selected}
                className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition ${selected ? "border-orange-500 bg-orange-500 text-white shadow-md shadow-orange-200" : "border-slate-200 bg-white text-[#17234e] hover:border-orange-300 hover:bg-orange-50"}`}
              >
                <Icon size={18} weight="duotone" aria-hidden="true" />
                {title}
              </button>
            );
          })}
        </nav>

        <div className="mt-3 space-y-7">
          {filteredSections.map((section) => {
            const index = sections.findIndex(
              (item) => item.title === section.title,
            );
            const Icon = sectionIcons[index] ?? BookOpen;
            return (
              <section
                key={section.title}
                aria-labelledby={`site-map-${index}`}
              >
                <div className="mb-3 flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-600">
                    <Icon size={23} weight="fill" aria-hidden="true" />
                  </span>
                  <h2
                    id={`site-map-${index}`}
                    className="m-0 whitespace-nowrap text-lg font-extrabold tracking-tight sm:text-xl"
                  >
                    {section.title}
                  </h2>
                  <div className="h-px flex-1 bg-orange-300" />
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">
                    {section.links.length}{" "}
                    {section.links.length === 1 ? "Page" : "Pages"}
                  </span>
                </div>
                <ul
                  className={`grid list-none gap-3 p-0 ${section.links.length < 3 ? "md:grid-cols-2" : section.links.length < 5 ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-2 xl:grid-cols-3"}`}
                >
                  {section.links.map((link) => {
                    const CardIcon = sectionIcons[index] ?? BookOpen;
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className="group flex h-full min-h-[78px] items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-3 py-3 shadow-[0_3px_10px_-8px_rgba(15,23,42,.55)] transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500"
                        >
                          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600">
                            <CardIcon
                              size={23}
                              weight="duotone"
                              aria-hidden="true"
                            />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-bold leading-tight text-[#111e49]">
                              {link.label}
                            </span>
                            <span className="mt-1 line-clamp-2 block text-xs leading-[1.35] text-slate-600">
                              {describe(link.label, link.href, section.title)}
                            </span>
                          </span>
                          <ArrowRight
                            size={19}
                            weight="bold"
                            className="shrink-0 text-orange-500 transition group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
          {filteredSections.length === 0 && (
            <div className="rounded-2xl border border-dashed border-orange-300 bg-white/80 px-6 py-14 text-center">
              <MagnifyingGlass size={32} className="mx-auto text-orange-500" />
              <h2 className="mb-0 mt-3 text-xl font-bold">No pages found</h2>
              <p className="mb-0 mt-1 text-sm text-slate-600">
                Try another search term or select a different category.
              </p>
            </div>
          )}
        </div>

        <div className="mt-9 flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#14214a] p-6 text-white sm:flex-row sm:items-center sm:px-8">
          <div>
            <p className="m-0 text-xs font-bold uppercase tracking-widest text-orange-300">
              {pageCount} pages and resources
            </p>
            <h2 className="mb-0 mt-1 text-xl font-extrabold">
              Looking for something else?
            </h2>
            <p className="mb-0 mt-1 text-sm text-white/70">
              Contact the school team or view the XML sitemap for search
              engines.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/contact/contact-us"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              <EnvelopeSimple size={18} />
              Contact the School
            </Link>
            <a
              href="/sitemap.xml"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/30 px-4 text-sm font-bold text-white transition hover:bg-white/10"
            >
              XML Sitemap
              <ArrowRight size={17} />
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
