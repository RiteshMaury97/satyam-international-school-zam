"use client";
import { useEffect, useState } from "react";
import type { CareerJob } from "@/features/careers/types";
import { CareersHero } from "./CareersHero";
import { JobCard } from "./JobCard";

const benefits = [
  "Professional Growth",
  "Collaborative Environment",
  "Innovative Teaching",
  "Student-Centred Learning",
  "Supportive Leadership",
  "Career Development",
];
const process = [
  "Online Application",
  "Application Review",
  "Shortlisting",
  "Interview / Demo Class",
  "Final Selection",
  "Joining",
];
export function CareersListing() {
  const [jobs, setJobs] = useState<CareerJob[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [contact, setContact] = useState({ phone: "", email: "", address: "" });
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
  }, []);
  useEffect(() => {
    fetch("/api/careers/contact").then((r) => r.json()).then((data: { contact?: typeof contact }) => { if (data.contact) setContact(data.contact); }).catch(() => undefined);
  }, []);
  return (
    <main className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6">
      <CareersHero />
      <section>
        <h2 className="text-2xl font-extrabold text-[#142456]">Why Join Us?</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((item) => (
            <div
              key={item}
              className="rounded-xl border border-slate-100 bg-white p-4 font-semibold text-slate-700"
            >
              ✦ {item}
            </div>
          ))}
        </div>
      </section>
      <section id="opportunities" className="scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-orange-700">
              Join our team
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-[#142456]">
              Current Opportunities
            </h2>
          </div>
          <p className="text-sm text-slate-500">
            Open roles at Satyam International School
          </p>
        </div>
        {loading ? (
          <p role="status" className="mt-6 rounded-xl bg-white p-8 text-slate-600">
            Loading vacancies…
          </p>
        ) : error ? (
          <p
            role="alert"
            className="mt-6 rounded-xl bg-red-50 p-5 text-red-800"
          >
            {error}
          </p>
        ) : jobs.length ? (
          <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <p className="mt-6 rounded-2xl border border-dashed border-orange-200 bg-white p-10 text-center text-slate-600">
            We currently have no active vacancies. Please check back later for
            future opportunities.
          </p>
        )}
      </section>
      <section className="rounded-2xl bg-orange-50 p-6">
        <h2 className="text-2xl font-extrabold text-[#142456]">
          Recruitment Process
        </h2>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {process.map((item, i) => (
            <li key={item} className="rounded-xl bg-white p-4">
              <span className="mr-2 font-black text-orange-600">0{i + 1}</span>
              {item}
            </li>
          ))}
        </ol>
        <p className="mt-5 text-sm leading-6 text-slate-600">
          Please provide accurate personal, educational and professional
          information. Submission of an application does not guarantee
          employment. Only shortlisted candidates will be contacted.
        </p>
        <div className="mt-4 rounded-xl bg-white p-4 text-sm text-slate-700">
          <h3 className="font-bold text-[#142456]">Contact the school recruitment team</h3>
          {contact.phone && <p className="mt-2">Phone: <a className="font-semibold text-orange-700" href={`tel:${contact.phone}`}>{contact.phone}</a></p>}
          {contact.email && <p>Email: <a className="font-semibold text-orange-700" href={`mailto:${contact.email}`}>{contact.email}</a></p>}
          {contact.address && <p>{contact.address}</p>}
          {!contact.phone && !contact.email && <a className="font-semibold text-orange-700 underline" href="/contact/contact-us">Contact the school office</a>}
        </div>
      </section>
    </main>
  );
}
