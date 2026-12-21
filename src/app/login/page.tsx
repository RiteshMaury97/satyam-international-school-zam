import {
  ArrowRight,
  Building2 as Buildings,
  Files,
  BookOpenCheck as BookOpenText,
  GraduationCap,
  Monitor,
  Rocket,
  ShieldCheck,
  LogIn as SignIn,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";

import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Choose a Sign-in",
  "Choose the Satyam International School service you want to access.",
  "/login",
  { index: false },
);

const loginOptions = [
  {
    title: "TC Login",
    description:
      "Download or verify transfer certificates and access related services.",
    href: "https://tc.sischool.in/admin/login",
    icon: Files,
    accent: "orange",
  },
  {
    title: "School ERP",
    description:
      "Access the school ERP portal for students, parents and teachers.",
    href: "https://tiny.sischool.in/sis-school_erp",
    icon: Buildings,
    accent: "blue",
  },
  {
    title: "School Library ERP",
    description:
      "Search, issue and manage books through the school library portal.",
    href: "https://tiny.sischool.in/sis-library",
    icon: BookOpenText,
    accent: "purple",
  },
  {
    title: "Staff Login",
    description: "Sign in to the staff and school administration portal.",
    href: "/admin/login",
    icon: SignIn,
    accent: "green",
  },
] as const;

const accessBenefits = [
  {
    title: "Secure Access",
    description: "Role-based and protected sign-in",
    Icon: ShieldCheck,
  },
  {
    title: "Quick & Easy",
    description: "School services in one place",
    Icon: Rocket,
  },
  {
    title: "Any Device",
    description: "Works across desktop, tablet and mobile",
    Icon: Monitor,
  },
  {
    title: "Need Help?",
    description: "Contact the school office for assistance",
    Icon: GraduationCap,
  },
];

const accentClasses: Record<string, string> = {
  orange: "from-[#ff8b35] to-[#ed5a00] border-[#f6c6a8] text-[#ee6105]",
  blue: "from-[#6b72e8] to-[#4655ca] border-[#cbd0ff] text-[#4a59d0]",
  purple: "from-[#d77bc6] to-[#b951a7] border-[#edc5e5] text-[#ba56a8]",
  green: "from-[#74cfc2] to-[#37a99f] border-[#b9e3de] text-[#2ca59c]",
};

export default function LoginHubPage() {
  return (
    <main
      id="main-content"
      className="overflow-hidden bg-[#fffaf7] text-[#101f50]"
    >
      <section className="relative isolate min-h-[300px] overflow-hidden bg-[#fff3e9] sm:min-h-[340px]">
        <Image
          src="/img/schoolbuilding/satyam-school-building.jpeg"
          alt="Satyam International School campus"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[center_42%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#fff7f1] via-[#fff7f1]/95 to-[#fff7f1]/15"
        />
        <div
          aria-hidden="true"
          className="absolute -right-40 -top-64 -z-10 size-[43rem] rounded-full border-[18px] border-[#f47712]/80"
        />
        <div className="mx-auto flex min-h-[300px] max-w-[1440px] items-center px-5 py-10 sm:min-h-[340px] sm:px-8 lg:px-12">
          <div className="max-w-3xl">
            <p className="flex items-center gap-4 text-xs font-bold uppercase tracking-[.2em] text-[#e65e05] sm:text-sm">
              Satyam International School{" "}
              <span aria-hidden="true" className="h-0.5 w-20 bg-[#f47712]" />
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-[1.06] tracking-tight text-[#101f50] sm:text-6xl lg:text-7xl">
              Choose a <span className="text-[#ed5a00]">Destination</span>
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-7 text-[#536078] sm:text-2xl">
              Select the school service you want to continue to.
            </p>
          </div>
        </div>
      </section>

      <section
        aria-label="School service destinations"
        className="mx-auto grid max-w-[1440px] gap-5 px-5 py-8 sm:px-8 sm:py-10 md:grid-cols-2 xl:grid-cols-4 lg:px-12"
      >
        {loginOptions.map(
          ({ title, description, href, icon: Icon, accent }) => (
            <a
              key={title}
              href={href}
              className={`group relative flex min-h-[300px] flex-col overflow-hidden rounded-[1.75rem] border bg-white p-6 shadow-[0_14px_36px_-25px_rgba(37,43,78,.35)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_22px_42px_-26px_rgba(37,43,78,.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ed5a00] sm:min-h-[330px] sm:p-8`}
            >
              <span className="flex items-start justify-between">
                <span
                  className={`grid size-[68px] place-items-center rounded-2xl bg-gradient-to-br ${accentClasses[accent]} text-white shadow-sm`}
                >
                  <Icon size={36} aria-hidden="true" />
                </span>
                <Icon
                  size={74}
                  className="text-[#f7ded0] transition group-hover:scale-105"
                  aria-hidden="true"
                />
              </span>
              <h2 className="mt-5 text-2xl font-extrabold tracking-tight text-[#101f50]">
                {title}
              </h2>
              <p className="mt-2 max-w-[17rem] text-base leading-6 text-[#536078]">
                {description}
              </p>
              <span className="mt-auto flex justify-end pt-5">
                <span
                  className={`grid size-12 place-items-center rounded-xl bg-gradient-to-br ${accentClasses[accent]} text-white shadow-sm transition group-hover:translate-x-1`}
                >
                  <ArrowRight size={25} aria-hidden="true" />
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`absolute -bottom-6 -left-4 h-11 w-[120%] -rotate-2 bg-gradient-to-r ${accentClasses[accent]} opacity-50`}
              />
            </a>
          ),
        )}
      </section>

      <section
        aria-label="Access support"
        className="border-t border-[#f3ded3] bg-white/75"
      >
        <div className="mx-auto grid max-w-[1440px] gap-3 px-5 py-6 sm:px-8 sm:py-8 sm:grid-cols-2 xl:grid-cols-4 lg:px-12">
          {accessBenefits.map(({ title, description, Icon }, index) => (
            <div
              key={title}
              className={`flex items-center gap-4 px-3 py-3 ${index > 0 ? "xl:border-l xl:border-[#f3d8ca] xl:pl-6" : ""}`}
            >
              <Icon
                size={38}
                className="shrink-0 text-[#ed5a00]"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-bold text-[#101f50]">{title}</h2>
                <p className="mt-0.5 text-sm text-[#536078]">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
