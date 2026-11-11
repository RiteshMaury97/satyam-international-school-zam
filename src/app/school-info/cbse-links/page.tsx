import type { Metadata } from "next";
import { ArrowSquareOut, GraduationCap } from "@phosphor-icons/react/dist/ssr";
import { SiteBreadcrumb } from "@/components/shared/layout/Breadcrumb";

export const metadata: Metadata = {
  title: "Important CBSE Links | Satyam International School",
  description:
    "Quick access to official CBSE portals for SARAS affiliation, LOC, results, examinations, curriculum, circulars, and sample papers.",
  alternates: { canonical: "/school-info/cbse-links" },
};

const linkGroups = [
  {
    title: "CBSE portals",
    links: [
      {
        label: "CBSE Official Website",
        description: "Board announcements, notices, and official information.",
        href: "https://www.cbse.gov.in/",
      },
      {
        label: "CBSE Academic",
        description: "Academic resources, curriculum, and learning materials.",
        href: "https://cbseacademic.nic.in/",
      },
      {
        label: "SARAS Affiliation Portal",
        description: "CBSE school affiliation and related services.",
        href: "https://saras.cbse.gov.in/SARAS",
      },
      {
        label: "Affiliated Schools Directory",
        description:
          "Search the official directory of CBSE affiliated schools.",
        href: "https://saras.cbse.gov.in/SARAS/Home/Category_Wise",
      },
      {
        label: "Pariksha Sangam",
        description:
          "CBSE examination services, including school examination workflows and LOC information.",
        href: "https://parikshasangam.cbse.gov.in/ps/",
      },
    ],
  },
  {
    title: "Examinations & results",
    links: [
      {
        label: "CBSE Examination Circulars",
        description:
          "Current examination notices, datesheets, and instructions.",
        href: "https://www.cbse.gov.in/cbsenew/examination_Circular.html",
      },
      {
        label: "Examination Bye-Laws",
        description: "Rules and regulations for CBSE examinations.",
        href: "https://www.cbse.gov.in/cbsenew/examinationbyelaws.html",
      },
      {
        label: "CBSE Results",
        description: "Official board examination results when released.",
        href: "https://results.cbse.nic.in/",
      },
      {
        label: "CBSE Academic Circulars",
        description: "Academic updates and circulars from CBSE.",
        href: "https://cbseacademic.nic.in/circulars.html",
      },
    ],
  },
  {
    title: "Curriculum & preparation",
    links: [
      {
        label: "Curriculum and Syllabus",
        description: "Current curriculum and subject syllabi for CBSE classes.",
        href: "https://cbseacademic.nic.in/curriculum_2026.html",
      },
      {
        label: "Current Sample Question Papers",
        description: "Current session practice papers and marking schemes.",
        href: "https://cbseacademic.nic.in/SQP_CLASSX_2026-27.html",
      },
      {
        label: "Sample Question Paper Archive",
        description: "Practice papers from previous academic sessions.",
        href: "https://cbseacademic.nic.in/sqp_archive.html",
      },
      {
        label: "CBSE Training Portal",
        description: "Teacher training and capacity building resources.",
        href: "https://cbseit.in/cbse/2022/ET/frmlListing",
      },
      {
        label: "CTET Official Website",
        description:
          "Central Teacher Eligibility Test information and updates.",
        href: "https://ctet.nic.in/",
      },
    ],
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
            { label: "Important CBSE Links" },
          ]}
        />
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          School Information
        </p>
        <h1 className="m-0 text-[clamp(2.4rem,6vw,4rem)] font-semibold tracking-[-.055em]">
          Important CBSE Links
        </h1>
        <p className="mt-4 max-w-[700px] text-base leading-7 text-white/75">
          Quick access to official CBSE portals for affiliation, LOC, results,
          examinations, curriculum, and study resources.
        </p>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 sm:px-8 sm:py-14">
        {linkGroups.map((group) => (
          <section
            key={group.title}
            aria-labelledby={group.title.replaceAll(" ", "-")}
          >
            <div className="mb-4 flex items-center gap-3">
              <GraduationCap
                size={27}
                weight="duotone"
                className="text-brand-action"
                aria-hidden="true"
              />
              <h2
                id={group.title.replaceAll(" ", "-")}
                className="m-0 text-2xl font-bold text-brand-deep"
              >
                {group.title}
              </h2>
            </div>
            <ul className="grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {group.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-border-default bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-action hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action"
                  >
                    <span>
                      <span className="block font-bold text-brand-deep group-hover:text-brand-action">
                        {link.label}
                      </span>
                      <span className="mt-2 block text-sm leading-6 text-text-secondary">
                        {link.description}
                      </span>
                    </span>
                    <ArrowSquareOut
                      size={19}
                      className="mt-0.5 shrink-0 text-text-muted"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className="border-t border-border-default pt-5 text-sm leading-6 text-text-muted">
          These links open official CBSE websites in a new tab. Availability of
          examination services such as LOC may depend on CBSE schedules and
          school access.
        </p>
      </div>
    </main>
  );
}
