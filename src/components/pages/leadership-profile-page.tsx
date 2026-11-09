import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
} from "@phosphor-icons/react/dist/ssr";
import type { LeadershipProfile } from "@/lib/leadership-profiles";

export function LeadershipProfilePage({
  profile,
}: {
  profile: LeadershipProfile;
}) {
  return (
    <main
      id="main-content"
      className="min-h-[70vh] bg-[linear-gradient(135deg,#FAF3F0_0%,#FFFFFF_48%,#F7CCAC_100%)] px-5 py-12 sm:px-8 sm:py-16"
    >
      <div className="mx-auto max-w-5xl">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-slate-600">
          <Link href="/" className="hover:text-orange-700">
            Home
          </Link>
          <span className="mx-2">/</span>
          <Link href="/#leadership-heading" className="hover:text-orange-700">
            Executive Leadership Team
          </Link>
          <span className="mx-2">/</span>
          <span aria-current="page" className="font-semibold text-slate-900">
            {profile.name}
          </span>
        </nav>

        <article className="overflow-hidden rounded-[32px] border border-orange-100 bg-white shadow-[0_24px_70px_-42px_rgba(227,96,5,.5)]">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
            <div className="grid min-h-72 place-items-center bg-[radial-gradient(ellipse_at_top,#FDF9F7_0%,#F7CCAC_58%,#E9AE94_100%)] p-10 lg:min-h-[470px]">
              {profile.photo ? (
                <div className="relative h-72 w-full max-w-sm overflow-hidden rounded-[28px] border-4 border-white shadow-xl lg:h-[390px]">
                  <Image
                    src={profile.photo}
                    alt={`${profile.name}, ${profile.role}`}
                    fill
                    sizes="(max-width: 1023px) 80vw, 400px"
                    style={{
                      objectPosition: profile.photoPosition || "50% 50%",
                    }}
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="grid size-44 place-items-center rounded-full border-8 border-white bg-gradient-to-br from-orange-500 to-orange-700 text-5xl font-extrabold tracking-wide text-white shadow-xl sm:size-56">
                  {profile.initials}
                </div>
              )}
            </div>
            <div className="p-7 sm:p-10 lg:p-12">
              <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.16em] text-orange-700">
                <GraduationCap size={20} aria-hidden="true" /> Executive
                Leadership Team
              </p>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-brand-deep sm:text-4xl">
                {profile.name}
              </h1>
              <span className="mt-4 inline-flex rounded-full bg-orange-100 px-5 py-2 text-sm font-bold text-orange-900">
                {profile.role}
              </span>
              <p className="mt-7 text-base leading-7 text-slate-700">
                {profile.introduction}
              </p>
              <section
                className="mt-6 rounded-2xl border-l-4 border-orange-500 bg-orange-50/80 p-5"
                aria-labelledby="leadership-message"
              >
                <h2
                  id="leadership-message"
                  className="text-lg font-bold text-brand-deep"
                >
                  A message from our school
                </h2>
                <p className="mb-0 mt-2 text-sm leading-6 text-slate-700">
                  {profile.message}
                </p>
              </section>
              {profile.existingPath && (
                <Link
                  href={profile.existingPath}
                  className="mt-6 inline-flex items-center gap-2 font-semibold text-orange-700 underline decoration-orange-300 underline-offset-4 hover:text-orange-900"
                >
                  Visit {profile.role} page{" "}
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </article>

        <Link
          href="/#leadership-heading"
          className="mt-7 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-brand-deep transition hover:border-orange-400 hover:bg-orange-50"
        >
          <ArrowLeft size={17} aria-hidden="true" /> Back to leadership team
        </Link>
      </div>
    </main>
  );
}
