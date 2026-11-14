"use client";

import {
  ArrowSquareOut,
  BellRinging,
  BookOpen,
  ChartBar,
  ClipboardText,
  ClockCounterClockwise,
  FileText,
  Globe,
  GraduationCap,
  GridFour,
  IdentificationCard,
  SoccerBall,
  Stack,
  SquaresFour,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import { useState, type KeyboardEvent } from "react";

const categories = [
  { id: "all", label: "All Resources", Icon: SquaresFour },
  { id: "official", label: "Official Websites", Icon: Globe },
  { id: "curriculum", label: "Curriculum & Examination", Icon: BookOpen },
  { id: "circulars", label: "Circulars & Notifications", Icon: FileText },
  { id: "services", label: "Other Services", Icon: GraduationCap },
] as const;

const sections = [
  {
    id: "official",
    title: "Official CBSE Resources",
    description: "Official websites and major portals of CBSE.",
    Icon: Globe,
    resources: [
      {
        title: "CBSE Official Website",
        href: "https://www.cbse.gov.in/",
        Icon: Globe,
      },
      {
        title: "CBSE Academic",
        href: "https://cbseacademic.nic.in/",
        Icon: GraduationCap,
      },
      {
        title: "CBSE Results",
        href: "https://results.digilocker.gov.in/",
        Icon: ChartBar,
      },
      {
        title: "CBSE SARAS",
        href: "https://saras.cbse.gov.in/",
        Icon: IdentificationCard,
      },
      {
        title: "OASIS Login",
        href: "https://saras.cbse.gov.in/oasis/Login/Login",
        Icon: UsersThree,
      },
      {
        title: "OASIS Portal",
        href: "https://saras.cbse.gov.in/oasis/",
        Icon: SquaresFour,
      },
      {
        title: "Pariksha Sangam",
        href: "https://parikshasangam.cbse.gov.in/ps/",
        Icon: GraduationCap,
      },
      {
        title: "School Pre-Examination Portal",
        href: "https://www.cbse.gov.in/cbsenew/pareeksha_sangam/schoolB.html",
        Icon: Stack,
      },
      {
        title: "School Examination Services",
        href: "https://www.cbse.gov.in/cbsenew/Pareeksha_Sangam/schoolC.html",
        Icon: ClipboardText,
      },
      {
        title: "CBSE Latest Notifications",
        href: "https://www.cbse.gov.in/cbsenew/cbse.html",
        Icon: BellRinging,
      },
    ],
  },
  {
    id: "curriculum",
    title: "Curriculum and Examination Resources",
    description:
      "Syllabus, curriculum, sample papers, marking schemes and examination resources.",
    Icon: BookOpen,
    resources: [
      {
        title: "CBSE Curriculum 2026-27",
        href: "https://cbseacademic.nic.in/curriculum_2027.html",
        Icon: BookOpen,
      },
      {
        title: "Class 10 Sample Papers",
        href: "https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html",
        Icon: FileText,
      },
      {
        title: "Class 12 Sample Papers",
        href: "https://cbseacademic.nic.in/SQP_CLASSXII_2026-27.html",
        Icon: FileText,
      },
      {
        title: "Previous Year Question Papers",
        href: "https://www.cbse.gov.in/cbsenew/question-paper.html",
        Icon: ClockCounterClockwise,
      },
      {
        title: "CBSE Marking Schemes",
        href: "https://www.cbse.gov.in/cbsenew/marking-scheme.html",
        Icon: SquaresFour,
      },
      {
        title: "Skill Education",
        href: "https://cbseacademic.nic.in/skill-education.html",
        Icon: BookOpen,
      },
      {
        title: "Skill Education Curriculum",
        href: "https://cbseacademic.nic.in/skill-education-curriculum.html",
        Icon: GridFour,
      },
      {
        title: "Skill Education Sample Papers",
        href: "https://cbseacademic.nic.in/skill-education-sqp.html",
        Icon: FileText,
      },
    ],
  },
  {
    id: "circulars",
    title: "Circulars and Notifications",
    description: "Current academic and examination announcements from CBSE.",
    Icon: BellRinging,
    resources: [
      {
        title: "Academic Circulars",
        href: "https://cbseacademic.nic.in/circulars.html",
        Icon: FileText,
      },
      {
        title: "CBSE Examination Circulars",
        href: "https://www.cbse.gov.in/cbsenew/examination_circular.html",
        Icon: ClipboardText,
      },
    ],
  },
  {
    id: "services",
    title: "Other CBSE Services",
    description:
      "Additional useful services for schools, students and stakeholders.",
    Icon: GraduationCap,
    resources: [
      {
        title: "CBSE Sports Portal",
        href: "https://academic.cbseit.in/sports/",
        Icon: SoccerBall,
      },
      {
        title: "DigiLocker (CBSE)",
        href: "https://www.digilocker.gov.in/",
        Icon: IdentificationCard,
      },
    ],
  },
] as const;

function displayAddress(href: string) {
  return (
    new URL(href).hostname.replace(/^www\./, "") +
    new URL(href).pathname.replace(/\/$/, "")
  );
}

export function CbseResourceDirectory() {
  const [activeCategory, setActiveCategory] = useState("all");
  const visibleSections =
    activeCategory === "all"
      ? sections
      : sections.filter((section) => section.id === activeCategory);

  function moveCategoryFocus(event: KeyboardEvent<HTMLDivElement>) {
    const currentIndex = categories.findIndex(
      (category) => category.id === activeCategory,
    );
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight")
      nextIndex = (currentIndex + 1) % categories.length;
    else if (event.key === "ArrowLeft")
      nextIndex = (currentIndex - 1 + categories.length) % categories.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = categories.length - 1;
    else return;
    event.preventDefault();
    setActiveCategory(categories[nextIndex].id);
    document.getElementById(`cbse-category-${categories[nextIndex].id}`)?.focus();
  }

  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-12 sm:px-7 lg:px-10">
      <div
        role="tablist"
        aria-label="Filter CBSE resources by category"
        className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-2"
        onKeyDown={moveCategoryFocus}
      >
        {categories.map(({ id, label, Icon }) => {
          const active = activeCategory === id;
          return (
            <button
              key={id}
              id={`cbse-category-${id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="cbse-resource-panel"
              tabIndex={active ? 0 : -1}
              onClick={() => setActiveCategory(id)}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border px-4 text-sm font-bold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${active ? "border-orange-600 bg-orange-600 text-white shadow-sm" : "border-orange-500 bg-white text-[#10234f] hover:bg-orange-50"}`}
            >
              <Icon size={19} weight="bold" aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>

      <div
        id="cbse-resource-panel"
        role="tabpanel"
        aria-labelledby={`cbse-category-${activeCategory}`}
        className="grid gap-4"
      >
        {visibleSections.map(({ id, title, description, Icon, resources }) => (
          <section
            key={id}
            aria-labelledby={`cbse-${id}-title`}
            className="rounded-2xl border border-orange-200 bg-white/90 p-4 shadow-[0_2px_10px_rgba(16,35,79,0.04)] sm:p-5"
          >
            <div className="mb-3 flex items-start gap-3">
              <Icon
                size={31}
                weight="duotone"
                className="mt-0.5 shrink-0 text-orange-600"
                aria-hidden="true"
              />
              <div>
                <h2
                  id={`cbse-${id}-title`}
                  className="m-0 text-xl font-extrabold tracking-tight text-[#10234f]"
                >
                  {title}
                </h2>
                <p className="mb-0 mt-0.5 text-sm text-[#10234f]">
                  {description}
                </p>
              </div>
            </div>
            <ul className="grid list-none gap-2.5 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {resources.map(
                ({ title: resourceTitle, href, Icon: ResourceIcon }) => (
                  <li key={href}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex min-h-[60px] items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 shadow-sm transition hover:border-orange-300 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                    >
                      <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-orange-50 text-orange-600 transition group-hover:bg-orange-100">
                        <ResourceIcon
                          size={22}
                          weight="duotone"
                          aria-hidden="true"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-extrabold leading-tight text-[#10234f]">
                          {resourceTitle}
                        </span>
                        <span className="mt-0.5 block truncate text-xs text-[#31456f]">
                          {displayAddress(href)}
                        </span>
                      </span>
                      <ArrowSquareOut
                        size={18}
                        weight="bold"
                        aria-hidden="true"
                        className="shrink-0 text-[#10234f] group-hover:text-orange-600"
                      />
                    </a>
                  </li>
                ),
              )}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
