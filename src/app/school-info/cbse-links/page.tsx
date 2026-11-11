import type { Metadata } from "next";
import { GraduationCap } from "@phosphor-icons/react/dist/ssr";
import { SiteBreadcrumb } from "@/components/shared/layout/Breadcrumb";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Important CBSE Resources | Satyam International School",
  description:
    "Contact the school office for current board, examination, curriculum, and study resources.",
  alternates: { canonical: "/school-info/cbse-links" },
};

const resourceGroups = [
  {
    title: "Board information",
    description:
      "For board announcements, affiliation information, and official notices, contact the school office.",
  },
  {
    title: "Examinations and results",
    description:
      "For current examination schedules, instructions, and result information, contact the school office.",
  },
  {
    title: "Curriculum and preparation",
    description:
      "Curriculum documents, syllabi, sample papers, and marking schemes will be listed here after the school uploads and publishes them.",
  },
];

export default function CbseLinksPage() {
  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <header className="bg-brand-deep px-5 py-12 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-14">
        <SiteBreadcrumb
          className="mb-6 text-white/75 [&_a]:text-white/75 [&_a:hover]:text-white [&_[aria-current=page]]:text-white"
          items={[
            { label: "Home", href: "/" },
            { label: "School Info", href: "/school-info/academic-calendar" },
            { label: "Important CBSE Resources" },
          ]}
        />
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          School Information
        </p>
        <h1 className="m-0 text-[clamp(2.4rem,6vw,4rem)] font-semibold tracking-[-.055em]">
          Important CBSE Resources
        </h1>
        <p className="mt-4 max-w-[700px] text-base leading-7 text-white/75">
          Contact the school office for current board and examination resources.
        </p>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 sm:px-8 sm:py-14">
        <section
          aria-label="Academic documents"
          className="flex flex-wrap gap-3"
        >
          <Link
            href="/school-info/cbse-curriculum"
            className="rounded-lg bg-brand-deep px-5 py-3 text-sm font-semibold text-white"
          >
            CBSE Curriculum
          </Link>
          <Link
            href="/school-info/cbse-syllabus"
            className="rounded-lg bg-brand-deep px-5 py-3 text-sm font-semibold text-white"
          >
            SIS Syllabus
          </Link>
        </section>
        <section aria-labelledby="resource-list-title">
          <div className="mb-4 flex items-center gap-3">
            <GraduationCap
              size={27}
              weight="duotone"
              className="text-brand-action"
              aria-hidden="true"
            />
            <h2
              id="resource-list-title"
              className="m-0 text-2xl font-bold text-brand-deep"
            >
              Resource information
            </h2>
          </div>
          <ul className="grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {resourceGroups.map((group) => (
              <li
                key={group.title}
                className="h-full rounded-2xl border border-border-default bg-white p-5 shadow-sm"
              >
                <h3 className="m-0 font-bold text-brand-deep">{group.title}</h3>
                <p className="mb-0 mt-2 text-sm leading-6 text-text-secondary">
                  {group.description}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
