import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicJob } from "@/features/careers/services/jobs";
import { pageMetadata } from "@/lib/seo";

export const runtime = "nodejs";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const job = await getPublicJob(slug);
  if (!job) return { title: "Career opportunity | Satyam International School", robots: { index: false, follow: false } };
  const description = `${job.title} at Satyam International School, Zamania. ${job.department} role in ${job.location}. Review qualifications, responsibilities and application details.`;
  return pageMetadata(job.title, description, `/careers/${encodeURIComponent(slug)}`);
}
export default async function CareerJobPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const job = await getPublicJob(slug); if (!job) notFound();
  return <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6"><Link href="/careers" className="text-sm font-bold text-orange-700">← All Careers</Link><article className="mt-5 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:p-10"><p className="font-bold uppercase tracking-wider text-orange-700">{job.department} · {job.employmentType}</p><h1 className="mt-2 text-4xl font-black text-[#142456]">{job.title}</h1><p className="mt-5 leading-7 text-slate-700">{job.description}</p><dl className="mt-7 grid gap-4 rounded-2xl bg-orange-50 p-5 sm:grid-cols-3">{[["Location", job.location], ["Openings", String(job.openings)], ["Experience", job.experience], ["Qualification", job.qualification], ["Application deadline", job.closingDate || "Until filled"], ...(job.salaryRange ? [["Published salary range", job.salaryRange]] : [])].map(([label, value]) => <div key={label}><dt className="text-xs font-semibold uppercase text-slate-500">{label}</dt><dd className="mt-1 font-bold text-[#142456]">{value}</dd></div>)}</dl>{[["Responsibilities", job.responsibilities], ["Required skills", job.skills], ["Eligibility", job.eligibility], ["Required documents", job.requiredDocuments]].map(([heading, items]) => <section key={String(heading)} className="mt-7"><h2 className="text-xl font-extrabold text-[#142456]">{heading}</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">{(items as string[]).map((item) => <li key={item}>{item}</li>)}</ul></section>)}<Link href={`/careers/apply?job=${encodeURIComponent(job.id)}`} className="mt-9 inline-flex rounded-xl bg-orange-600 px-6 py-3 font-bold text-white">Apply for This Position</Link></article></main>;
}
