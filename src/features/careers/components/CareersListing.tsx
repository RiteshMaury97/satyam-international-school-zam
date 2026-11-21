"use client";
import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { CareerJob } from "@/features/careers/types";
import { CareersHero } from "./CareersHero";
import { JobCard } from "./JobCard";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

const benefits = [
  [
    "♧",
    "Professional Growth",
    "Continuous learning and training",
    "bg-rose-50 text-orange-700",
  ],
  [
    "♟",
    "Collaborative Culture",
    "Work with a dedicated and supportive team",
    "bg-blue-50 text-blue-600",
  ],
  [
    "♧",
    "Innovative Teaching",
    "Use modern and creative teaching methods",
    "bg-amber-50 text-amber-600",
  ],
  [
    "▣",
    "Student-Centred Learning",
    "Focus on holistic student development",
    "bg-green-50 text-green-600",
  ],
  [
    "♧",
    "Supportive Leadership",
    "Guidance, recognition and open communication",
    "bg-violet-50 text-violet-700",
  ],
  [
    "↗",
    "Career Development",
    "Clear pathways for long-term growth",
    "bg-orange-50 text-orange-700",
  ],
];
const process = [
  "Online Application",
  "Application Review",
  "Shortlisting",
  "Interview / Demo Class",
  "Final Selection",
  "Onboarding & Joining",
];

export function CareersListing() {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [contact, setContact] = useState({ phone: "", email: "", address: "" });
  const [department, setDepartment] = useState("all");
  useEffect(() => {
    fetch("/api/careers/jobs")
      .then(async (r) => {
        const data = (await r.json()) as { jobs?: CareerJob[]; error?: string };
        if (!r.ok) throw new Error(data.error);
        setJobs(data.jobs ?? []);
      })
      .catch((e: unknown) =>
        setError(
          e instanceof Error ? e.message : "Vacancies could not be loaded.",
        ),
      )
      .finally(() => setLoading(false));
    fetch("/api/careers/contact")
      .then((r) => r.json())
      .then((data: { contact?: typeof contact }) => {
        if (data.contact) setContact(data.contact);
      })
      .catch(() => undefined);
  }, []);
  const departments = useMemo(
    () => [...new Set(jobs.map((job) => job.department).filter(Boolean))],
    [jobs],
  );
  const visibleJobs =
    department === "all"
      ? jobs
      : jobs.filter((job) => job.department === department);
  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:py-8">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 px-1 text-sm font-semibold text-[#142456]"
      >
        <Link href="/" className="hover:text-orange-700">
          ⌂ <span className="sr-only">Home</span>
        </Link>
        <span className="text-slate-400">/</span>
        <span className="text-orange-700">Careers</span>
      </nav>
      <CareersHero />
      <section id="why-us" className="scroll-mt-24">
        <div className="mb-4">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#142456]">
            <span className="h-1 w-8 rounded-full bg-orange-600" />
            Why Work With Us?
          </h2>
          <p className="mt-1 pl-10 text-sm text-slate-600">
            A supportive and progressive workplace for passionate educators and
            professionals.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {benefits.map(([icon, title, body, color]) => (
            <article
              key={title}
              className={`rounded-2xl p-4 text-center ${color}`}
            >
              <span aria-hidden="true" className="text-3xl font-bold">
                {icon}
              </span>
              <h3 className="mt-2 text-sm font-extrabold text-[#142456]">
                {title}
              </h3>
              <p className="mt-1 text-xs leading-5 text-[#26345d]">{body}</p>
            </article>
          ))}
        </div>
      </section>
      <section
        id="opportunities"
        className="scroll-mt-24 border-t border-orange-100 pt-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight text-[#142456]">
              <span className="h-1 w-8 rounded-full bg-orange-600" />
              Current Opportunities
            </h2>
            <p className="mt-1 pl-10 text-sm text-slate-600">
              Explore and apply for teaching and non-teaching positions at
              Satyam International School.
            </p>
          </div>
          <FieldLabel className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-[#142456] shadow-sm">
            <span aria-hidden="true">▽</span>
            <span className="sr-only">Filter by department</span>
            <Select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="max-w-40 bg-transparent outline-none"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
          </FieldLabel>
        </div>
        {loading ? (
          <p
            role="status"
            className="mt-5 rounded-2xl bg-white p-8 text-slate-600"
          >
            Loading vacancies…
          </p>
        ) : error ? (
          <>
            <ToastOnMessage
              message={error}
              title="Vacancies unavailable"
              description="We could not load current openings. Refresh the page or try again shortly."
            />
            <p className="mt-5 rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-slate-600">
              Vacancies are temporarily unavailable. Please try again shortly.
            </p>
          </>
        ) : visibleJobs.length ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleJobs.map((job, index) => (
              <JobCard key={job.id} job={job} featured={index === 0} />
            ))}
          </div>
        ) : (
          <p className="mt-5 rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-slate-600">
            We currently have no active vacancies. Please check back later for
            future opportunities.
          </p>
        )}
      </section>
      <section className="rounded-[24px] border border-orange-100 bg-gradient-to-br from-orange-50 to-white p-5 sm:p-7">
        <h2 className="text-2xl font-extrabold tracking-tight text-[#142456]">
          Our Recruitment Process
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          A simple and transparent process to find the right talent.
        </p>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {process.map((item, i) => (
            <li
              key={item}
              className="relative flex flex-col items-center text-center"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full bg-orange-100 text-2xl text-orange-700">
                {["▤", "⌕", "♟", "▣", "✿", "↔"][i]}
              </span>
              <span className="mt-1 text-sm font-black text-orange-700">
                0{i + 1}
              </span>
              <span className="max-w-32 text-sm font-bold leading-5 text-[#142456]">
                {item}
              </span>
              {i < 5 && (
                <span
                  aria-hidden="true"
                  className="absolute right-[-10px] top-4 hidden text-xl text-orange-600 lg:block"
                >
                  ›
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>
      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
        <aside className="flex items-center gap-4 rounded-2xl border border-orange-100 bg-white p-4 shadow-sm">
          <span className="shrink-0 font-extrabold text-orange-700">
            ⓘ Important Note
          </span>
          <span className="h-10 w-px bg-orange-200" />
          <p className="text-xs leading-5 text-[#26345d]">
            Please provide accurate personal, educational and professional
            information. Submission of an application does not guarantee
            employment. Only shortlisted candidates will be contacted.
          </p>
        </aside>
        <aside className="rounded-2xl border border-orange-200 bg-white p-4 text-sm text-[#142456] shadow-sm">
          <p className="font-semibold">For any queries, contact</p>
          {contact.email ? (
            <a
              className="font-extrabold text-orange-700 hover:underline"
              href={`mailto:${contact.email}`}
            >
              {contact.email}
            </a>
          ) : (
            <a
              className="font-extrabold text-orange-700 hover:underline"
              href="/contact/contact-us"
            >
              Contact the school office
            </a>
          )}
          {contact.phone && (
            <p>
              <a
                className="text-xs font-semibold"
                href={`tel:${contact.phone}`}
              >
                {contact.phone}
              </a>
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}
