import { Link2 } from "lucide-react";
import type { ComponentType } from "react";
import {
  FacebookLogo,
  InstagramLogo,
  LinkedinLogo,
  XLogo,
  YoutubeLogo,
} from "@/components/common/brand-icons";
import {
  allSocialLinks,
  footerSocialLinks,
  primarySocialLinks,
} from "@/config/social-links";

type SocialPlatform =
  | "instagram"
  | "facebook"
  | "youtube"
  | "x"
  | "linkedin"
  | "socialWall";
type Variant = "footer" | "grid" | "compact" | "inline";
type SocialIcon = ComponentType<{ size?: number; "aria-hidden"?: boolean }>;

const iconByPlatform = {
  instagram: InstagramLogo,
  facebook: FacebookLogo,
  youtube: YoutubeLogo,
  x: XLogo,
  linkedin: LinkedinLogo,
  socialWall: Link2,
} satisfies Record<SocialPlatform, SocialIcon>;

const toneByPlatform: Record<SocialPlatform, string> = {
  instagram:
    "bg-gradient-to-br from-[#833ab4] via-[#e1306c] to-[#f77737] text-white",
  facebook: "bg-[#1877f2] text-white",
  youtube: "bg-[#ff0000] text-white",
  x: "bg-slate-900 text-white",
  linkedin: "bg-[#0a66c2] text-white",
  socialWall: "bg-[#0077b6] text-white",
};

export function SocialLinks({
  variant = "inline",
  includeSocialWall = false,
}: {
  variant?: Variant;
  includeSocialWall?: boolean;
}) {
  const links = includeSocialWall ? allSocialLinks : primarySocialLinks;
  const entries = variant === "footer" ? footerSocialLinks : links;
  const layout = {
    footer: "flex flex-wrap items-center gap-2.5",
    compact: "flex flex-wrap items-center gap-2",
    inline: "flex flex-wrap items-center gap-3",
    grid: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
  }[variant];

  return (
    <nav aria-label="Official school social links" className={layout}>
      {entries.map((entry) => {
        const platform = entry.platform as SocialPlatform;
        const Icon = iconByPlatform[platform];
        const label = `${entry.name}${"key" in entry ? ` ${entry.key.slice(-1)}` : ""}`;
        const iconSize =
          variant === "grid" ? 23 : variant === "footer" ? 20 : 18;
        const base =
          "transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0077b6]";

        if (variant === "grid") {
          return (
            <a
              key={entry.url}
              href={entry.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit Satyam International School on ${label}`}
              className="flex min-h-20 items-center gap-4 rounded-2xl border border-sky-100 bg-white p-4 shadow-sm hover:shadow-md"
            >
              <span
                className={`grid size-11 shrink-0 place-items-center rounded-xl ${toneByPlatform[platform]}`}
              >
                <Icon size={iconSize} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold text-[#03045e]">
                  {label}
                </span>
                <span className="mt-1 block text-sm text-slate-600">
                  Visit our {entry.name} page
                </span>
              </span>
              <span className="text-sm font-bold text-[#0077b6]">Visit</span>
            </a>
          );
        }

        return (
          <a
            key={entry.url}
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Satyam International School on ${label}`}
            title={label}
            className={`${base} inline-flex items-center gap-2 rounded-full ${variant === "footer" || variant === "compact" ? "px-3" : "px-4"} min-h-10 ${toneByPlatform[platform]}`}
          >
            <Icon size={iconSize} aria-hidden="true" />
            {variant === "inline" && (
              <span className="text-sm font-bold">{label}</span>
            )}
          </a>
        );
      })}
    </nav>
  );
}
