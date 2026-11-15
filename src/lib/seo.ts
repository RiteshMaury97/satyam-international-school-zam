import type { Metadata } from "next";

export function pageMetadata(
  title: string,
  description: string,
  path: string,
  options: { index?: boolean } = {},
): Metadata {
  const canonical = path.startsWith("/") ? path : `/${path}`;
  const fullTitle = `${title} | Satyam International School`;
  const url = `https://sischool.in${canonical}`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url,
      siteName: "Satyam International School",
      title: fullTitle,
      description,
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: "Satyam International School",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/opengraph-image"],
    },
    robots: { index: options.index ?? true, follow: true },
  };
}
