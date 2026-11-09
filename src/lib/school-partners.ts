export const schoolPartners = [
  {
    slug: "satyam-iti",
    name: "Satyam ITI",
    fullName: "Satyam Industrial Training Institute",
    logo: "/partner/satyam-iti-logo.jpg",
    alt: "Satyam Industrial Training Institute gear emblem",
    href: "/partners/satyam-iti",
    description:
      "Satyam ITI is part of the institutions featured in the Satyam International School partner community.",
  },
  {
    slug: "buddham-sharanam-mahavidyalaya",
    name: "Buddham Sharanam Mahavidyalaya",
    fullName: "Buddham Sharanam Mahavidyalaya",
    logo: "/partner/buddham-sharanam-mahavidyalaya-logo.jpg",
    alt: "Buddham Sharanam Mahavidyalaya emblem",
    href: "/partners/buddham-sharanam-mahavidyalaya",
    description:
      "Buddham Sharanam Mahavidyalaya is part of the institutions featured in the Satyam International School partner community.",
  },
  {
    slug: "satyam-international-school",
    name: "Satyam International School",
    fullName: "Satyam International School",
    logo: "/partner/satyam-international-school-logo.jpg",
    alt: "Satyam International School gold and purple school crest",
    href: "/about/about-school",
    description:
      "Learn about the school, its learning approach, values and community.",
  },
] as const;

export function getSchoolPartner(slug: string) {
  return schoolPartners.find((partner) => partner.slug === slug);
}
