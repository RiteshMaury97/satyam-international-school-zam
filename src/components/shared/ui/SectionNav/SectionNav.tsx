import Link from "next/link";
import {
  BookOpen,
  BriefcaseBusiness,
  FileText,
  GraduationCap,
  LockKeyhole,
  Shield,
  Users,
  UsersRound,
} from "lucide-react";

const icons = {
  admissions: GraduationCap,
  enquiries: UsersRound,
  careers: BriefcaseBusiness,
  academics: BookOpen,
  content: FileText,
  users: Users,
  security: Shield,
  privacy: LockKeyhole,
  "my-workspace": UsersRound,
} as const;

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
          {(() => {
            const Icon = icons[section.id as keyof typeof icons];
            return (
              <span className="inline-flex items-center gap-2">
                {Icon && <Icon size={16} />}
                {section.title}
              </span>
            );
          })()}
        </Link>
      ))}
    </nav>
  );
}
