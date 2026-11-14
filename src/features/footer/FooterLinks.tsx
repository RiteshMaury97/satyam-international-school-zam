import Link from "next/link";
import type { NavigationLink } from "@/config/navigation";

export function FooterLinks({ title, links }: { title: string; links: readonly NavigationLink[] }) {
  return (
    <details open className="group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold uppercase tracking-[.12em] text-white [&::-webkit-details-marker]:hidden">
        {title}<span aria-hidden="true" className="ml-3 text-brand-accent md:hidden">＋</span>
      </summary>
      <nav aria-label={title}>
        <ul className="mt-3 grid gap-2 p-0 text-sm">
          {links.map(({ href, label }) => (
            <li key={href} className="list-none">
              <Link className="inline-flex min-h-8 items-center text-white/75 transition-colors hover:text-brand-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent" href={href}>{label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
