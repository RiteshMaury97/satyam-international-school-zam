"use client";

import { useState } from "react";
import Link from "next/link";
import type { NavigationLink } from "@/config/navigation";

export function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: readonly NavigationLink[];
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section>
      <h2 className="m-0">
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((value) => !value)}
          className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-lg font-extrabold uppercase leading-5 text-[#101f43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600"
        >
          {title}
          <span aria-hidden="true" className="ml-3 text-orange-600 md:hidden">
            {expanded ? "−" : "+"}
          </span>
        </button>
      </h2>
      <div className={expanded ? "block" : "hidden md:block"}>
        <nav aria-label={title}>
          <ul className="mt-3 grid gap-2 p-0 text-sm">
            {links.map(({ href, label }) => (
              <li key={href} className="list-none">
                <Link
                  className="group inline-flex min-h-8 items-center gap-3 text-[15px] text-[#101f43] transition-colors hover:text-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                  href={href}
                >
                  <span aria-hidden="true" className="text-xl leading-none text-orange-600 transition-transform group-hover:translate-x-0.5">›</span>{label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
