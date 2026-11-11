import Link from "next/link";
import { CldImage } from "next-cloudinary";
import { SiteBreadcrumb } from "@/components/shared/layout/Breadcrumb";
import type { PageBlock, SchoolPageDocument } from "@/lib/page-content";
import type { LeadershipProfile } from "@/lib/leadership-profiles";

type SchoolContentPageProps = {
  page: SchoolPageDocument;
  breadcrumb: string[];
  showPortrait: boolean;
  leadershipProfile?: LeadershipProfile;
};

function RichText({ value }: { value: string }) {
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  const parts = value.split(pattern);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        const linkMatch = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(part);
        if (linkMatch) {
          return (
            <a
              key={index}
              href={linkMatch[2]}
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-brand-deep underline"
            >
              {linkMatch[1]}
            </a>
          );
        }
        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

function ContentBlock({ block }: { block: PageBlock }) {
  if (block.type === "heading") {
    return (
      <h2 className="text-2xl font-semibold leading-8 mt-8 first:mt-0">
        {block.text}
      </h2>
    );
  }

  if (block.type === "list") {
    return (
      <ul className="text-base font-normal leading-6 mt-4 list-disc space-y-2 pl-6 text-text-secondary">
        {block.items.map((item, index) => (
          <li key={`${index}-${item}`}>{item}</li>
        ))}
      </ul>
    );
  }

  return (
    <p className="text-base font-normal leading-6 mt-4 whitespace-pre-line text-text-secondary">
      {block.type === "richText" ? <RichText value={block.text} /> : block.text}
    </p>
  );
}

export function SchoolContentPage({
  page,
  breadcrumb,
  showPortrait,
  leadershipProfile,
}: SchoolContentPageProps) {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
    >
      <SiteBreadcrumb
        className="mb-6"
        items={breadcrumb.map((label, index) => ({
          label,
          ...(index === 0 ? { href: "/about/about-school" } : {}),
        }))}
      />

      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article className="min-w-0">
          <header className="max-w-3xl">
            <p className="text-sm font-medium leading-5 text-brand-deep">
              Satyam International School
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {page.title}
            </h1>
          </header>

          {showPortrait && page.portraitImagePublicId && (
            <figure className="mt-8 max-w-sm">
              <CldImage
                src={page.portraitImagePublicId}
                width={720}
                height={900}
                crop="fill"
                gravity="face"
                alt={`${page.title} portrait`}
                className="aspect-[4/5] w-full rounded-2xl object-cover"
              />
            </figure>
          )}

          <div className="mt-8 max-w-3xl">
            {page.blocks.map((block, index) => (
              <ContentBlock key={`${block.type}-${index}`} block={block} />
            ))}
            {page.blocks.length === 0 && (
              <p className="text-base font-normal leading-6 text-text-muted">
                This page is coming soon. We are preparing it and will publish
                it shortly.
              </p>
            )}
            {leadershipProfile && (
              <section
                className="mt-8 rounded-2xl border-l-4 border-orange-500 bg-orange-50/80 p-5"
                aria-labelledby="leadership-message"
              >
                <h2
                  id="leadership-message"
                  className="text-lg font-bold text-brand-deep"
                >
                  A message from our school
                </h2>
                <p className="mb-0 mt-2 text-sm leading-6 text-slate-700">
                  {leadershipProfile.message}
                </p>
              </section>
            )}
          </div>
        </article>

        <aside className="rounded-2xl bg-brand-deep p-6 text-white lg:sticky lg:top-8">
          <p className="text-sm font-medium leading-5 text-white/75">
            Admissions
          </p>
          <h2 className="text-2xl font-semibold leading-8 mt-2">
            Have questions about admission?
          </h2>
          <p className="text-sm font-normal leading-5 mt-3 text-white/75">
            Speak with the school team and get answers before you decide.
          </p>
          <Link
            href="/online-admission-form"
            className="btn btn-secondary mt-6 w-full"
          >
            Enquire about admission
          </Link>
          <p className="text-sm font-normal leading-5 mt-4 text-white/75">
            Monday to Saturday, 9:00 AM to 2:00 PM
          </p>
        </aside>
      </div>
    </main>
  );
}
