import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react/dist/ssr";
import { notFound } from "next/navigation";
import { getSchoolPartner, schoolPartners } from "@/lib/school-partners";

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
    return { title: "Partner not found | Satyam International School" };
  }

  return {
    title: `${partner.fullName} | Satyam International School`,
    description: partner.description,
    alternates: { canonical: `/partners/${partner.slug}` },
  };
}

export default async function PartnerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const partner = getSchoolPartner(slug);
  if (!partner || partner.slug === "satyam-international-school") notFound();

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
