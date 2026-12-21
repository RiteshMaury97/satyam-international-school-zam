import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2 as Buildings,
  CircleCheck as CheckCircle,
  GraduationCap,
  Handshake,
  Medal,
  Sprout as Plant,
  UsersRound as UsersThree,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { notFound } from "next/navigation";
import { getSchoolPartner, schoolPartners } from "@/lib/school-partners";
import { pageMetadata } from "@/lib/seo";

const detailPartners = schoolPartners.filter(
  (partner) => partner.slug !== "satyam-international-school",
);

export function generateStaticParams() {
  return detailPartners.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const partner = getSchoolPartner(slug);
  if (!partner || partner.slug === "satyam-international-school") {
    return {
      title: "Partner not found | Satyam International School",
      robots: { index: false, follow: false },
    };
  }

  return pageMetadata(
    partner.fullName,
    partner.description,
    `/partners/${partner.slug}`,
  );
}

export default async function PartnerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const partner = getSchoolPartner(slug);
  if (!partner || partner.slug === "satyam-international-school") notFound();

  if (slug === "satyam-iti") {
    const highlights = [
      { label: "Vocational & Technical Training", Icon: GraduationCap },
      { label: "Industry-Oriented Programs", Icon: Medal },
      { label: "Skill Development & Employability", Icon: UsersThree },
      { label: "Practical, Hands-on Learning", Icon: CheckCircle },
      { label: "Trusted Training Partner", Icon: Buildings },
    ];

    return (
      <main id="main-content" className="bg-[#fff9f6] text-[#101f50]">
        <section className="relative isolate flex min-h-[190px] items-center overflow-hidden bg-[#252b4e] sm:min-h-[215px]">
          <Image
            src="/img/schoolbuilding/satyam-school-building.jpeg"
            alt="Satyam International School campus"
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[center_42%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-[#11162f]/95 via-[#11162f]/75 to-[#11162f]/10"
          />
          <div
            aria-hidden="true"
            className="absolute -left-28 -top-44 -z-10 size-[29rem] rounded-full border-[18px] border-[#f47712]/85"
          />
          <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
            <nav
              aria-label="Breadcrumb"
              className="mb-3 flex flex-wrap items-center gap-2 text-sm text-white/80"
            >
              <Link href="/" className="hover:text-white">
                Home
              </Link>
              <span aria-hidden="true">›</span>
              <Link href="/#our-partners" className="hover:text-white">
                Our Partners
              </Link>
              <span aria-hidden="true">›</span>
              <span aria-current="page" className="text-white">
                {partner.fullName}
              </span>
            </nav>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Our <span className="text-[#ff921f]">Partners</span>
            </h1>
            <p className="mt-2 text-base text-white sm:text-lg">
              Institutions working with us for better learning
            </p>
            <div
              aria-hidden="true"
              className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
            />
          </div>
        </section>

        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2.2fr)_minmax(300px,.85fr)]">
            <article className="grid overflow-hidden rounded-3xl border border-[#f3d8ca] bg-white shadow-[0_18px_45px_-30px_rgba(227,96,5,.55)] md:grid-cols-[.8fr_1.2fr]">
              <div className="relative min-h-[280px] bg-[#10162f] sm:min-h-[380px]">
                <Image
                  src={partner.logo}
                  alt={partner.alt}
                  fill
                  sizes="(max-width: 767px) 100vw, 380px"
                  className="object-contain p-7 sm:p-10"
                  priority
                />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-10">
                <p className="mb-3 text-sm font-bold uppercase tracking-[.12em] text-[#e36005]">
                  Satyam International School <span aria-hidden="true">—</span>{" "}
                  Partner
                </p>
                <h2 className="text-3xl font-bold leading-tight tracking-tight text-[#101f50] sm:text-4xl">
                  {partner.fullName}
                </h2>
                <p className="mt-4 text-base font-medium leading-7 text-[#252b4e]">
                  Satyam ITI is one of the institutions featured in the Satyam
                  International School partner community.
                </p>
                <p className="mt-3 text-base leading-7 text-[#666b78]">
                  The institute focuses on vocational and technical training,
                  practical skill development and career-oriented learning.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/contact/contact-us"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f47712] to-[#df4a00] px-6 font-semibold text-white shadow-md transition hover:brightness-105"
                  >
                    Ask about the Institute{" "}
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/#our-partners"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#f47712] px-5 font-semibold text-[#101f50] transition hover:bg-[#fff3eb]"
                  >
                    <ArrowLeft size={17} aria-hidden="true" /> All Partners
                  </Link>
                </div>
              </div>
            </article>

            <aside
              aria-labelledby="partner-highlights-heading"
              className="rounded-3xl border border-[#f5dfd1] bg-gradient-to-br from-[#fff2e9] to-white p-5 shadow-[0_15px_35px_-30px_rgba(227,96,5,.5)] sm:p-7"
            >
              <div className="flex items-center gap-3">
                <Medal
                  size={36}
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h2
                  id="partner-highlights-heading"
                  className="text-2xl font-bold text-[#101f50] sm:text-3xl"
                >
                  Key Highlights
                </h2>
              </div>
              <div
                aria-hidden="true"
                className="mb-5 ml-12 mt-2 h-1 w-16 rounded-full bg-[#f47712]"
              />
              <ul className="space-y-3">
                {highlights.map(({ label, Icon }) => (
                  <li
                    key={label}
                    className="flex items-center gap-3 rounded-2xl p-2 text-sm font-semibold text-[#101f50] sm:text-base"
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#ffeadb]">
                      <Icon
                        size={26}
                        className="text-[#e36005]"
                        aria-hidden="true"
                      />
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </main>
    );
  }

  if (slug === "buddham-sharanam-mahavidyalaya") {
    const highlights = [
      { label: "Undergraduate & Postgraduate Programs", Icon: GraduationCap },
      { label: "Academic Excellence", Icon: BookOpen },
      { label: "Holistic Student Development", Icon: UsersThree },
      { label: "Value-Based Education", Icon: Plant },
      { label: "Trusted Academic Partner", Icon: Handshake },
    ];

    return (
      <main id="main-content" className="bg-[#fff9f6] text-[#101f50]">
        <section className="relative isolate flex min-h-[190px] items-center overflow-hidden bg-[#252b4e] sm:min-h-[215px]">
          <Image
            src="/img/schoolbuilding/satyam-school-building.jpeg"
            alt="Satyam International School campus"
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover object-[center_42%]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-r from-[#11162f]/95 via-[#11162f]/75 to-[#11162f]/10"
          />
          <div
            aria-hidden="true"
            className="absolute -left-28 -top-44 -z-10 size-[29rem] rounded-full border-[18px] border-[#f47712]/85"
          />
          <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
            <nav
              aria-label="Breadcrumb"
              className="mb-3 flex flex-wrap items-center gap-2 text-sm text-white/80"
            >
              <Link href="/" className="hover:text-white">
                Home
              </Link>
              <span aria-hidden="true">›</span>
              <Link href="/#our-partners" className="hover:text-white">
                Our Partners
              </Link>
              <span aria-hidden="true">›</span>
              <span aria-current="page" className="text-white">
                {partner.fullName}
              </span>
            </nav>
            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Our <span className="text-[#ff921f]">Partners</span>
            </h1>
            <p className="mt-2 text-base text-white sm:text-lg">
              Institutions working with us for better learning
            </p>
            <div
              aria-hidden="true"
              className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
            />
          </div>
        </section>

        <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2.2fr)_minmax(300px,.85fr)]">
            <article className="grid overflow-hidden rounded-3xl border border-[#f3d8ca] bg-white shadow-[0_18px_45px_-30px_rgba(227,96,5,.55)] md:grid-cols-[.8fr_1.2fr]">
              <div className="relative min-h-[280px] bg-[#10162f] sm:min-h-[380px]">
                <Image
                  src={partner.logo}
                  alt={partner.alt}
                  fill
                  sizes="(max-width: 767px) 100vw, 380px"
                  className="object-contain p-7 sm:p-10"
                  priority
                />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-10">
                <p className="mb-3 text-sm font-bold uppercase tracking-[.12em] text-[#e36005]">
                  Satyam International School <span aria-hidden="true">—</span>{" "}
                  Partner
                </p>
                <h2 className="text-3xl font-bold leading-tight tracking-tight text-[#101f50] sm:text-4xl">
                  {partner.fullName}
                </h2>
                <p className="mt-4 text-base font-medium leading-7 text-[#252b4e]">
                  Buddham Sharanam Mahavidyalaya is a valued academic partner of
                  Satyam International School, Zamania.
                </p>
                <p className="mt-3 text-base leading-7 text-[#666b78]">
                  The college is committed to quality higher education, holistic
                  development and value-based learning for students in the
                  region.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#fff2e9] px-4 py-2 text-sm font-semibold text-[#e36005]">
                    Higher Education
                  </span>
                  <span className="rounded-full bg-[#fff2e9] px-4 py-2 text-sm font-semibold text-[#e36005]">
                    Arts &amp; Science
                  </span>
                  <span className="rounded-full bg-[#fff2e9] px-4 py-2 text-sm font-semibold text-[#e36005]">
                    Skills &amp; Values
                  </span>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/contact/contact-us"
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f47712] to-[#df4a00] px-6 font-semibold text-white shadow-md transition hover:brightness-105"
                  >
                    Ask about the College{" "}
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/#our-partners"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-[#f47712] px-5 font-semibold text-[#101f50] transition hover:bg-[#fff3eb]"
                  >
                    <ArrowLeft size={17} aria-hidden="true" /> All Partners
                  </Link>
                </div>
              </div>
            </article>

            <aside
              aria-labelledby="partner-highlights-heading"
              className="rounded-3xl border border-[#f5dfd1] bg-gradient-to-br from-[#fff2e9] to-white p-5 shadow-[0_15px_35px_-30px_rgba(227,96,5,.5)] sm:p-7"
            >
              <div className="flex items-center gap-3">
                <Medal
                  size={36}
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h2
                  id="partner-highlights-heading"
                  className="text-2xl font-bold text-[#101f50] sm:text-3xl"
                >
                  Key Highlights
                </h2>
              </div>
              <div
                aria-hidden="true"
                className="mb-5 ml-12 mt-2 h-1 w-16 rounded-full bg-[#f47712]"
              />
              <ul className="space-y-3">
                {highlights.map(({ label, Icon }) => (
                  <li
                    key={label}
                    className="flex items-center gap-3 rounded-2xl p-2 text-sm font-semibold text-[#101f50] sm:text-base"
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#ffeadb]">
                      <Icon
                        size={26}
                        className="text-[#e36005]"
                        aria-hidden="true"
                      />
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main
      id="main-content"
      className="min-h-[65vh] bg-background-secondary px-5 py-12 sm:px-8 sm:py-16"
    >
      <div className="mx-auto max-w-5xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-sm text-text-muted"
        >
          <Link href="/" className="hover:text-brand-action">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/#our-partners" className="hover:text-brand-action">
            Our Partners
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-text-primary">{partner.fullName}</span>
        </nav>

        <article className="grid overflow-hidden rounded-3xl border border-border bg-white shadow-xl md:grid-cols-[.85fr_1.15fr]">
          <div className="flex min-h-72 items-center justify-center bg-secondary-dark p-8 sm:min-h-96">
            <div className="relative size-56 overflow-hidden rounded-full bg-white p-3 ring-4 ring-blue-950 sm:size-64">
              <Image
                src={partner.logo}
                alt={partner.alt}
                fill
                sizes="(max-width: 639px) 224px, 256px"
                className="rounded-full object-contain p-2"
                priority
              />
            </div>
          </div>
          <div className="flex flex-col justify-center p-7 sm:p-10">
            <p className="mb-3 text-xs font-bold uppercase tracking-[.16em] text-brand-action">
              Satyam International School · Partner
            </p>
            <h1 className="m-0 text-3xl font-bold leading-tight tracking-tight text-brand-deep sm:text-4xl">
              {partner.fullName}
            </h1>
            <p className="mt-5 text-base leading-7 text-text-secondary">
              {partner.description}
            </p>
            <p className="mt-3 text-sm leading-6 text-text-muted">
              This page is part of the school’s partner directory. Contact
              Satyam International School for more information.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/contact/contact-us"
                className="btn btn-primary min-h-11 rounded-full px-5"
              >
                Contact the School <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link
                href="/#our-partners"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-semibold text-brand-deep transition hover:bg-background-tertiary"
              >
                <ArrowLeft size={16} aria-hidden="true" /> All Partners
              </Link>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
