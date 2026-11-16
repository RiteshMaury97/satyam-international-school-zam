import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowDown,
  ArrowUpRight,
  BellRinging,
  PushPin,
  Star,
} from "@phosphor-icons/react/dist/ssr";
import { getPublishedCbseNoticeById } from "@/lib/cbse-notice-data";
import { formatSchoolDate } from "@/lib/format/date";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment";

export const revalidate = 300;

function dateLabel(value: string | null) {
  if (!value) return "Not listed by CBSE";
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  return (
    formatSchoolDate(date, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }) || value
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ noticeId: string }>;
}): Promise<Metadata> {
  const { noticeId } = await params;
  const notice = await getPublishedCbseNoticeById(noticeId);
  return notice
    ? {
        title: `${notice.title} | CBSE Notice Board | Satyam International School`,
        description:
          notice.description.slice(0, 160) ||
          `${notice.title} published by CBSE.`,
        alternates: { canonical: `/cbse-notices/${notice.id}` },
      }
    : { title: "CBSE Notice | Satyam International School" };
}

export default async function CbseNoticeDetailPage({
  params,
}: {
  params: Promise<{ noticeId: string }>;
}) {
  const { noticeId } = await params;
  const notice = await getPublishedCbseNoticeById(noticeId);
  if (!notice) notFound();

  const details = [
    ["Notice number", notice.noticeNumber],
    ["Category", notice.categories.join(", ") || null],
    ["Tags", notice.tags.join(", ") || null],
    ["Publication date", dateLabel(notice.publicationDate)],
    [
      "Effective date",
      notice.effectiveDate ? dateLabel(notice.effectiveDate) : null,
    ],
    ["Academic session", notice.academicSession],
    ["Applicable classes", notice.classes.join(", ") || null],
    ["Subjects", notice.subjects.join(", ") || null],
    ["Target audience", notice.targetAudience.join(", ") || null],
    ["Language", notice.languages.join(", ") || null],
  ].filter((item): item is [string, string] => Boolean(item[1]));

  return (
    <main id="main-content" className="min-h-[70vh] bg-background-primary">
      <div className="bg-brand-deep px-5 py-12 text-white sm:px-[max(1.25rem,calc((100vw-1000px)/2))] sm:py-16">
        <Link
          href="/cbse-notices"
          className="inline-flex items-center gap-2 text-sm font-semibold text-white/75 hover:text-white"
        >
          <ArrowLeft size={18} />
          All CBSE notices
        </Link>
        <p className="mb-2 mt-8 text-xs font-bold uppercase tracking-[.14em] text-brand-accent">
          Satyam International School · Official CBSE Notice
        </p>
        <h1 className="m-0 max-w-4xl text-[clamp(2rem,4vw,3.5rem)] font-semibold leading-tight tracking-[-.04em]">
          {notice.title}
        </h1>
        <p className="mb-0 mt-4 text-sm text-white/70">
          Published {dateLabel(notice.publicationDate)}
        </p>
      </div>
      <article className="mx-auto mb-24 mt-8 w-[calc(100%-2rem)] max-w-4xl rounded-2xl border border-border-default bg-white p-5 shadow-sm sm:mt-12 sm:p-8">
        <div className="flex flex-wrap gap-2">
          {notice.isPinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">
              <PushPin size={14} weight="fill" />
              Pinned
            </span>
          )}
          {notice.isFeatured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-800">
              <Star size={14} weight="fill" />
              Featured
            </span>
          )}
          {notice.categories.map((category) => (
            <span
              key={category}
              className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-800"
            >
              {category}
            </span>
          ))}
        </div>
        {notice.description && (
          <section className="mt-7">
            <h2 className="text-lg font-bold text-brand-deep">
              Notice details
            </h2>
            <p className="whitespace-pre-line text-base leading-7 text-text-secondary">
              {notice.description}
            </p>
          </section>
        )}
        <dl className="mb-0 mt-7 grid gap-4 border-y border-border-default py-6 sm:grid-cols-2">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-xs font-bold uppercase tracking-wide text-text-muted">
                {label}
              </dt>
              <dd className="mb-0 mt-1 text-sm text-text-primary">{value}</dd>
            </div>
          ))}
        </dl>
        {notice.attachments.length > 0 && (
          <section className="mt-7">
            <h2 className="text-lg font-bold text-brand-deep">
              Official attachments
            </h2>
            <ul className="mt-3 space-y-2">
              {notice.attachments.map((attachment) => (
                <li key={attachment.originalUrl}>
                  <Attachment className="border-border-default p-3">
                    <AttachmentMedia className="bg-orange-50 text-orange-700" />
                    <AttachmentContent>
                      <AttachmentTitle>{attachment.name}</AttachmentTitle>
                      <AttachmentDescription>
                        {attachment.fileType}
                        {attachment.language ? ` ? ${attachment.language}` : ""}
                        {attachment.fileSize ? ` ? ${attachment.fileSize}` : ""}
                      </AttachmentDescription>
                    </AttachmentContent>
                    <AttachmentTrigger
                      render={
                        <a
                          href={attachment.originalUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open or download ${attachment.name}`}
                        />
                      }
                    />
                    <a
                      href={attachment.originalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="relative z-10 inline-flex items-center gap-2 rounded-lg bg-brand-action px-3 py-2 text-xs font-bold text-white"
                    >
                      <ArrowDown size={16} />
                      Open / download
                    </a>
                  </Attachment>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section className="mt-7 flex flex-wrap gap-3 border-t border-border-default pt-6">
          <a
            href={notice.sourcePageUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-border-default px-4 py-2.5 text-sm font-bold text-brand-deep"
          >
            <BellRinging size={17} />
            Source page <ArrowUpRight size={15} />
          </a>
          {notice.originalNoticeUrl && (
            <a
              href={notice.originalNoticeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-brand-action px-4 py-2.5 text-sm font-bold text-white"
            >
              Original CBSE notice <ArrowUpRight size={15} />
            </a>
          )}
        </section>
      </article>
    </main>
  );
}
