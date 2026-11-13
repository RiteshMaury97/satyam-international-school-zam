import Link from "next/link";

export function SectionNav({
  sections,
  current,
  baseHref = "/admin/dashboard",
}: {
  sections: readonly { id: string; title: string }[];
  current?: string;
  baseHref?: string;
}) {
  return (
    <nav
      aria-label="Dashboard sections"
      className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2"
    >
      {sections.map((section) => (
        <Link
          key={section.id}
          href={`${baseHref}/${section.id}`}
          aria-current={current === section.id ? "page" : undefined}
          className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold ${current === section.id ? "bg-[#171a3a] text-white" : "text-slate-600 hover:bg-slate-100"}`}
        >
          {section.title}
        </Link>
      ))}
    </nav>
  );
}
