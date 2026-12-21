import { Link as LinkSimple } from "lucide-react";
import {
  FacebookLogo,
  InstagramLogo,
  LinkedinLogo,
  XLogo,
  YoutubeLogo,
} from "@/components/common/brand-icons";
import { SOCIAL_PLATFORMS, type SocialPlatform } from "@/lib/social/types";
import Link from "next/link";
import type { ReactNode } from "react";

const labels: Partial<Record<SocialPlatform, string>> = {
  instagram: "Instagram",
  facebook: "Facebook",
  youtube: "YouTube",
  x: "X",
  linkedin: "LinkedIn",
  other: "Other",
};

const icons: Partial<Record<SocialPlatform, ReactNode>> = {
  instagram: <InstagramLogo size={20} aria-hidden="true" />,
  facebook: <FacebookLogo size={20} aria-hidden="true" />,
  youtube: <YoutubeLogo size={20} aria-hidden="true" />,
  x: <XLogo size={20} aria-hidden="true" />,
  linkedin: <LinkedinLogo size={20} aria-hidden="true" />,
  other: <LinkSimple size={20} aria-hidden="true" />,
};

const iconStyles: Partial<Record<SocialPlatform, string>> = {
  youtube: "bg-[#ff0000] text-white hover:bg-[#d90000]",
  facebook: "bg-[#1877f2] text-white hover:bg-[#0d5fc5]",
  instagram:
    "bg-gradient-to-br from-[#833ab4] via-[#e1306c] to-[#f77737] text-white hover:brightness-110",
  linkedin: "bg-[#0a66c2] text-white hover:bg-[#084f98]",
  x: "bg-black text-white hover:bg-zinc-800",
  other: "bg-slate-200 text-[#142b50] hover:bg-slate-300",
};

function validHttpsUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function SocialLinks({
  links,
}: {
  links: Readonly<Record<string, unknown>>;
}) {
  const platforms = SOCIAL_PLATFORMS.map((platform) => {
    const href = validHttpsUrl(links[platform]);
    return {
      platform,
      href: href ?? `/social?platform=${encodeURIComponent(platform)}`,
      external: Boolean(href),
    };
  });
  return (
    <section aria-labelledby="footer-social-title" className="mt-5">
      <h2 id="footer-social-title" className="sr-only">
        Follow us
      </h2>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="inline-flex min-h-10 items-center rounded-full bg-orange-100 px-3 text-sm font-bold text-orange-700">
          Follow Us
        </span>
        <ul className="m-0 flex flex-wrap items-center gap-2 p-0">
          {platforms.map(({ platform, href, external }) => (
            <li key={platform} className="list-none">
              <Link
                href={href}
                target={external ? "_blank" : undefined}
                rel={external ? "noopener noreferrer" : undefined}
                aria-label={`Satyam International School on ${labels[platform] ?? platform}`}
                title={labels[platform] ?? platform}
                className={`grid size-10 place-items-center rounded-full text-xs font-bold shadow-sm transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${iconStyles[platform] ?? "bg-slate-200 text-[#142b50] hover:bg-slate-300"}`}
              >
                {icons[platform] ?? <LinkSimple size={20} aria-hidden="true" />}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
