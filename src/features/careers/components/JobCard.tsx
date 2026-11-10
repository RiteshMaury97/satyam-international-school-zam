import Link from "next/link";
import type { CareerJob } from "@/features/careers/types";

export function JobCard({ job }: { job: CareerJob }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-orange-100 bg-white p-6 shadow-sm">
      <p className="text-xs font-bold uppercase tracking-wider text-orange-700">
        {job.department} · {job.employmentType}
      </p>
      <h3 className="mt-3 text-xl font-extrabold text-[#142456]">
        {job.title}
      </h3>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
        {job.description}
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-slate-500">Location</dt>
          <dd className="font-semibold">{job.location}</dd>
        </div>
        <div>
          <dt className="text-slate-500">Openings</dt>
          <dd className="font-semibold">{job.openings}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-slate-500">Apply by</dt>
          <dd className="font-semibold">{job.closingDate || "Until filled"}</dd>
        </div>
      </dl>
      <div className="mt-5 flex gap-3">
        <Link
          href={`/careers/${job.slug}`}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-bold text-[#142456]"
        >
          View Details
        </Link>
        <Link
          href={`/careers/apply?job=${encodeURIComponent(job.id)}`}
          className="rounded-lg bg-orange-600 px-4 py-2 text-sm font-bold text-white"
        >
          Apply Now
        </Link>
      </div>
    </article>
  );
}
