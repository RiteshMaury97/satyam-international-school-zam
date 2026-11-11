import Link from "next/link";
import Image from "next/image";
import { getMediaUrl } from "@/lib/media-url";
import { SiteBreadcrumb } from "@/components/shared/layout/Breadcrumb";
import type { SchoolPageDocument } from "@/lib/page-content";
import type { LeadershipProfile } from "@/lib/leadership-profiles";
import { PageBlocks } from "@/components/shared/content/PageBlocks";

type SchoolContentPageProps = {
  page: SchoolPageDocument;
  breadcrumb: string[];
  showPortrait: boolean;
  leadershipProfile?: LeadershipProfile;
};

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
              <Image
                src={getMediaUrl({ path: page.portraitImagePublicId })}
                width={720}
                height={900}
                alt={`${page.title} portrait`}
                unoptimized
                className="aspect-[4/5] w-full rounded-2xl object-cover"
              />
            </figure>
          )}

          <div className="mt-8 max-w-3xl">
            <PageBlocks blocks={page.blocks} />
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
