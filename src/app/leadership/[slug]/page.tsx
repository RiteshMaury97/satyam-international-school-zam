import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LeadershipProfilePage } from "@/components/pages/leadership-profile-page";
import { LeadershipMessagePage } from "@/components/pages/leadership-message-page";
import { getLeadershipProfile } from "@/lib/leadership-profiles";

const newProfileSlugs = [
  "founder",
  "vice-principal",
  "coordinator",
  "counselor",
];

export function generateStaticParams() {
  return newProfileSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const profile = getLeadershipProfile(slug);
  if (!profile || !newProfileSlugs.includes(slug)) {
    return { title: "Page not found | Satyam International School" };
  }
  return {
    title: `${profile.name} | Satyam International School`,
    description: `${profile.role} at Satyam International School, Lodipur, Zamania.`,
    alternates: { canonical: `/leadership/${slug}` },
  };
}

export default async function LeadershipPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const profile = getLeadershipProfile(slug);
  if (!profile || !newProfileSlugs.includes(slug)) notFound();
  if (slug === "founder")
    return <LeadershipMessagePage profile={profile} variant="founder" />;
  if (slug === "vice-principal")
    return <LeadershipMessagePage profile={profile} variant="vice-principal" />;
  if (slug === "coordinator")
    return <LeadershipMessagePage profile={profile} variant="coordinator" />;
  if (slug === "counselor")
    return <LeadershipMessagePage profile={profile} variant="counselor" />;
  return <LeadershipProfilePage profile={profile} />;
}
