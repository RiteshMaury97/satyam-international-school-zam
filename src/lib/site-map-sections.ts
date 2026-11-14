import {
  NAVIGATION_SITEMAP_SECTIONS,
  STATIC_PUBLIC_ROUTES,
} from "@/config/navigation";

export type SiteMapLink = {
  label: string;
  href: string;
  description: string;
};

export type SiteMapSection = {
  title: string;
  description: string;
  icon: string;
  links: SiteMapLink[];
};

export const SITE_MAP_SECTIONS: SiteMapSection[] =
  NAVIGATION_SITEMAP_SECTIONS.map((section) => ({
    ...section,
    links: [...section.links],
  }));

export function getNavigationLabelForRoute(href: string): string | undefined {
  const normalized = href.split(/[?#]/, 1)[0].replace(/\/$/, "") || "/";
  for (const section of SITE_MAP_SECTIONS) {
    const link = section.links.find((item) => item.href === normalized);
    if (link) return link.label;
  }
  return undefined;
}

export { STATIC_PUBLIC_ROUTES };
