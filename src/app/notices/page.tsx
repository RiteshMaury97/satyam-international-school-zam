import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BellRinging } from "@phosphor-icons/react/dist/ssr";
import { getPublicNotices } from "@/lib/school-calendar-data";

export const metadata: Metadata = {
  title: "School Notice Board | Satyam International School",
  description: "Official announcements and updates from Satyam International School.",
  alternates: { canonical: "/notices" },
};

export const revalidate = 3600;

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export default async function NoticesPage() {
  let notices = [] as Awaited<ReturnType<typeof getPublicNotices>>;
  try { notices = await getPublicNotices(); } catch { /* show the public empty state if the data service is unavailable */ }

  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <div className="bg-brand-deep px-5 py-14 text-white sm:px-[max(1.25rem,calc((100vw-1180px)/2))] sm:py-16">
        <p className="mb-3 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">Satyam International School</p>
        <h1 className="m-0 text-[clamp(2.6rem,6vw,4.5rem)] font-semibold tracking-[-.055em]">School Notice Board</h1>
        <p className="mt-4 max-w-[680px] text-base leading-7 text-white/75">Official announcements and updates for families and students.</p>
      </div>
      <section className="mx-auto mb-24 mt-12 w-[calc(100%-2.5rem)] max-w-5xl" aria-label="Published school notices">
        {notices.length ? <div className="grid gap-4 md:grid-cols-2">
          {notices.map((notice) => <article key={notice.id} className="rounded-2xl border border-border-default bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-brand-action"><BellRinging size={19} />{notice.date ? formatDate(notice.date) : "School announcement"}</div>
            <h2 className="mt-3 text-xl font-bold text-brand-deep">{notice.title}</h2>
            {notice.summary && <p className="mt-2 leading-7 text-text-secondary">{notice.summary}</p>}
            {notice.body && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-text-secondary">{notice.body}</p>}
          </article>)}
        </div> : <div className="rounded-2xl border border-border-default bg-white px-8 py-12 text-center">
          <span className="mx-auto mb-4 grid size-[54px] place-items-center rounded-full bg-status-info-bg text-brand-french"><BellRinging size={28} /></span>
          <h2 className="m-0 text-xl font-bold text-brand-deep">No notices have been published yet</h2>
          <p className="mx-auto mb-5 mt-3 max-w-[480px] text-sm leading-7 text-text-secondary">New school announcements will appear here when published.</p>
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-brand-french"><ArrowLeft size={17} /> Back to home</Link>
        </div>}
      </section>
    </main>
  );
}
