import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoonPage } from "@/components/pages/coming-soon-page";
import { SchoolContentPage } from "@/components/pages/school-content-page";
import {
  getSchoolPage,
  isAboutPageSlug,
  type AboutPageSlug,
} from "@/lib/page-content";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 3600;

const pageTitles: Record<AboutPageSlug, string> = {
  "about-school": "About School",
  "directors-desk": "Director’s desk",
  "general-instruction": "General Instruction",
  "principal-desk": "Principal Desk",
  "special-features": "Special Features",
};

export async function generateStaticParams() {
  return Object.keys(pageTitles).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isAboutPageSlug(slug))
    return { title: "Page not found | Satyam International School" };

  const page = await getSchoolPage(slug);
  const title = page?.title ?? pageTitles[slug];

  return pageMetadata(
    title,
    `${title} at Satyam International School, Lodipur, Zamania.`,
    `/about/${slug}`,
  );
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isAboutPageSlug(slug)) notFound();

  const page = await getSchoolPage(slug);
  if (!page || page.blocks.length === 0) {
    return (
      <ComingSoonPage
        title={pageTitles[slug]}
        breadcrumb={["About Us", pageTitles[slug]]}
      />
    );
  }

  return (
    <SchoolContentPage
      page={page}
      breadcrumb={["About Us", page.title]}
      showPortrait={slug === "directors-desk" || slug === "principal-desk"}
    />
  );
}
