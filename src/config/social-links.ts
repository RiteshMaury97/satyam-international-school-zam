export const socialLinks = {
  instagram: {
    name: "Instagram",
    url: "https://www.instagram.com/sischoolzam/",
  },
  facebook: [
    {
      name: "Facebook",
      url: "https://www.facebook.com/sischoolzamgzp/",
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/sischoolzam/",
    },
  ],
  youtube: {
    name: "YouTube",
    url: "https://www.youtube.com/results?search_query=SATYAM+INTERNATIONAL+SCHOOL+ZAMANIA",
  },
  x: {
    name: "X (Twitter)",
    url: "https://x.com/sischoolzam",
  },
  linkedin: {
    name: "LinkedIn",
    url: "https://www.linkedin.com/company/sischoolzam/",
  },
  socialWall: {
    name: "School Social Wall",
    url: "https://www.sischool.in/social/",
  },
  googleReviews: {
    name: "Google Reviews",
    url: "https://g.page/r/CXEMcWLZrUNLEBM/review",
  },
} as const;

export const primarySocialLinks = [
  { platform: "instagram", ...socialLinks.instagram },
  ...socialLinks.facebook.map((link, index) => ({
    platform: "facebook" as const,
    ...link,
    key: `facebook-${index + 1}`,
  })),
  { platform: "youtube", ...socialLinks.youtube },
  { platform: "x", ...socialLinks.x },
  { platform: "linkedin", ...socialLinks.linkedin },
] as const;

export const allSocialLinks = [
  ...primarySocialLinks,
  { platform: "socialWall", ...socialLinks.socialWall },
] as const;

export const footerSocialLinks = primarySocialLinks;

export const schoolReviewLinks = [socialLinks.googleReviews] as const;
