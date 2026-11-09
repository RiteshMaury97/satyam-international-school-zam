import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LeadershipProfilePage } from "@/components/pages/leadership-profile-page";
import { SchoolContentPage } from "@/components/pages/school-content-page";
import {
  getSchoolPage,
  isAboutPageSlug,
  type AboutPageSlug,
} from "@/lib/page-content";
import { pageMetadata } from "@/lib/seo";
import { getLeadershipProfile } from "@/lib/leadership-profiles";
import { StudentLeadershipPage } from "@/components/pages/student-leadership-page";
import { AboutSchoolPage } from "@/components/pages/about-school-page";
import { LeadershipMessagePage } from "@/components/pages/leadership-message-page";
import { GeneralInstructionPage } from "@/components/pages/general-instruction-page";
import { SpecialFeaturesPage } from "@/components/pages/special-features-page";

export const revalidate = 3600;

const pageTitles: Record<AboutPageSlug, string> = {
  "about-school": "About School",
  "directors-desk": "Director’s desk",
  "general-instruction": "General Instruction",
  "principal-desk": "Principal Desk",
  "student-leadership": "Student Leadership",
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

  if (slug === "student-leadership") {
    return pageMetadata(
      "Student Leadership | Satyam International School",
      "Meet the student leaders and captains of Satyam International School.",
      "/about/student-leadership",
    );
  }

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
  if (slug === "student-leadership") return <StudentLeadershipPage />;
  if (slug === "general-instruction") return <GeneralInstructionPage />;
  if (slug === "special-features") return <SpecialFeaturesPage />;

  const page = await getSchoolPage(slug);
  if (slug === "directors-desk") {
    const managingDirector = getLeadershipProfile("managing-director");
    if (managingDirector) {
      return <LeadershipMessagePage profile={managingDirector} blocks={page?.blocks} />;
    }
  }
  if (slug === "principal-desk") {
    const principal = getLeadershipProfile("principal");
    if (principal) {
      return (
        <LeadershipMessagePage
          profile={principal}
          blocks={page?.blocks}
          variant="principal"
          portraitPublicId={page?.portraitImagePublicId}
        />
      );
    }
  }
  if (slug === "about-school") {
    return (
      <AboutSchoolPage
        page={page ?? { slug: "about-school", title: "About School", blocks: [] }}
      />
    );
  }
  if (!page || page.blocks.length === 0) {
    const profileSlug =
      slug === "directors-desk"
        ? "managing-director"
        : slug === "principal-desk"
          ? "principal"
          : null;
    const profile = profileSlug ? getLeadershipProfile(profileSlug) : null;
    if (profile) return <LeadershipProfilePage profile={profile} />;
    return (
      <main className="mx-auto max-w-3xl px-5 py-20 text-center">
        <p className="text-sm font-bold uppercase tracking-widest text-orange-700">
          About Satyam International School
        </p>
        <h1 className="mt-3 text-4xl font-bold text-brand-deep">
          {pageTitles[slug]}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-text-secondary">
          We are preparing this page with more information. Please contact the
          school if you need assistance.
        </p>
      </main>
    );
  }

  return (
    <SchoolContentPage
      page={page}
      breadcrumb={["About Us", page.title]}
      showPortrait={slug === "directors-desk" || slug === "principal-desk"}
      leadershipProfile={
        slug === "directors-desk"
          ? getLeadershipProfile("managing-director")
          : slug === "principal-desk"
            ? getLeadershipProfile("principal")
            : undefined
      }
    />
  );
}
