import { SOCIAL_PLATFORMS, type SocialPlatform } from "@/lib/social/types";

const labels: Record<SocialPlatform, string> = {
  instagram: "Instagram", facebook: "Facebook", youtube: "YouTube",
  x: "X", linkedin: "LinkedIn", other: "Other",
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

export function SocialLinks({ links }: { links: Readonly<Record<string, unknown>> }) {
  const configured = SOCIAL_PLATFORMS.flatMap((platform) => {
    const href = validHttpsUrl(links[platform]);
    return href ? [{ platform, href }] : [];
  });
  if (!configured.length) return null;
  return (
    <section aria-labelledby="footer-social-title" className="mt-5">
      <h2 id="footer-social-title" className="text-sm font-semibold text-white">Follow us</h2>
      <ul className="mt-2 flex flex-wrap gap-2 p-0">
        {configured.map(({ platform, href }) => (
          <li key={platform} className="list-none">
            <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Satyam International School on ${labels[platform]}`} className="grid size-11 place-items-center rounded-full border border-white/25 text-xs font-bold text-white/80 transition hover:border-brand-accent hover:text-brand-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent">
              {labels[platform] === "Other" ? "↗" : labels[platform] === "YouTube" ? "▶" : labels[platform] === "Instagram" ? "◎" : labels[platform] === "Facebook" ? "f" : labels[platform] === "LinkedIn" ? "in" : "𝕏"}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
