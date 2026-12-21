import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  ExternalLink,
  MapPin,
} from "lucide-react";
import Link from "next/link";
import type { CareerJob } from "@/features/careers/types";

export function JobCard({
  job,
  featured = false,
}: {
  job: CareerJob;
  featured?: boolean;
}) {
  return (
    <article
      className={`flex h-full flex-col rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${featured ? "border-orange-500" : "border-slate-200"}`}
    >
      <div className="flex items-center justify-between gap-2">
        {featured ? (
          <span className="rounded-full bg-orange-600 px-3 py-1 text-[11px] font-extrabold text-white">
            ★ Featured
          </span>
        ) : (
          <span />
        )}
        <span className="rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold text-orange-800">
          {job.department}
        </span>
      </div>
      <h3 className="mt-3 text-lg font-extrabold text-[#142456]">
        {job.title}
      </h3>
      <p className="mt-1 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
        {job.description}
      </p>
      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm text-[#142456]">
        <div>
          <dt className="sr-only">Location</dt>
          <dd className="font-semibold">
            <MapPin size={15} className="mr-1 inline" aria-hidden="true" />
            {job.location}
          </dd>
        </div>
        <div>
          <dt className="sr-only">Employment type and openings</dt>
          <dd className="font-semibold">
            <BriefcaseBusiness
              size={15}
              className="mr-1 inline"
              aria-hidden="true"
            />
            {job.employmentType}
          </dd>
        </div>
        <div className="col-span-2">
          <dt className="sr-only">Apply by</dt>
          <dd className="font-semibold">
            <CalendarDays
              size={15}
              className="mr-1 inline"
              aria-hidden="true"
            />
            Apply by: {job.closingDate || "Until filled"}
          </dd>
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          href={`/careers/${job.slug}`}
          className="rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-orange-700"
        >
          View Details{" "}
          <ArrowRight size={16} className="ml-1 inline" aria-hidden="true" />
        </Link>
        <Link
          href={`/careers/apply?job=${encodeURIComponent(job.id)}`}
          className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-[#142456] transition hover:border-orange-400"
        >
          <ExternalLink size={16} className="mr-1 inline" aria-hidden="true" />
          Apply Now
        </Link>
      </div>
    </article>
  );
}
