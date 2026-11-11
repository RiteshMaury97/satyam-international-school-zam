import type { Metadata } from "next";
import { ArrowSquareOut, GraduationCap } from "@phosphor-icons/react/dist/ssr";
import { SiteBreadcrumb } from "@/components/shared/layout/Breadcrumb";

export const metadata: Metadata = {
  title: "CBSE Sample Papers | Satyam International School",
  description:
    "Access official CBSE Class 10 and Class 12 sample question papers and marking schemes for the 2026–27 session.",
  alternates: { canonical: "/school-info/cbse-sample-papers" },
};

const paperLinks = [
  {
    title: "Class 10 Sample Papers & Marking Schemes",
    description:
      "Download subject-wise CBSE Class 10 sample question papers and marking schemes for 2026–27.",
    href: "https://cbseacademic.nic.in/sqp_classx_2026-27.html",
  },
  {
    title: "Class 12 Sample Papers & Marking Schemes",
    description:
      "Download subject-wise CBSE Class 12 sample question papers and marking schemes for 2026–27.",
    href: "https://cbseacademic.nic.in/SQP_CLASSXII_2026-27.html",
  },
  {
    title: "Previous Session Sample Papers",
    description:
      "Browse CBSE sample question papers from earlier academic sessions.",
    href: "https://cbseacademic.nic.in/sqp_archive.html",
  },
];

export default function CbseSamplePapersPage() {
  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <header className="bg-brand-deep px-5 py-12 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-14">
        <SiteBreadcrumb
          className="mb-6 text-white/75 [&_a]:text-white/75 [&_a:hover]:text-white [&_[aria-current=page]]:text-white"
          items={[
            { label: "Home", href: "/" },
            { label: "School Info", href: "/school-info/academic-calendar" },
            { label: "CBSE Sample Papers" },
          ]}
        />
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          School Information
        </p>
        <h1 className="m-0 text-[clamp(2.4rem,6vw,4rem)] font-semibold tracking-[-.055em]">
          CBSE Sample Papers
        </h1>
        <p className="mt-4 max-w-[700px] text-base leading-7 text-white/75">
          Practice with official CBSE sample question papers and use the
          marking schemes to understand how answers are assessed.
        </p>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-8 flex items-center gap-3">
          <GraduationCap
            size={27}
            weight="duotone"
            className="text-brand-action"
            aria-hidden="true"
          />
          <h2 className="m-0 text-2xl font-bold text-brand-deep">
            Academic Session 2026–27
          </h2>
        </div>
        <ul className="grid list-none gap-4 p-0 md:grid-cols-2">
          {paperLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-border-default bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-action hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-action"
              >
                <span>
                  <span className="block font-bold text-brand-deep group-hover:text-brand-action">
                    {link.title}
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
        <p className="mt-8 border-t border-border-default pt-5 text-sm leading-6 text-text-muted">
          These resources are published by CBSE and open in a new tab. Please
          check the CBSE Academic website for the latest papers and updates.
        </p>
      </div>
    </main>
  );
}
