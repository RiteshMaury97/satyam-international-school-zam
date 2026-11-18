import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  CircleCheck,
  Cloud,
  Code2,
  GraduationCap,
  Infinity,
  Laptop,
  Mail,
  Palette,
  Rocket,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Student Benefits Program",
  "Explore learning, creativity, email and productivity benefits for enrolled Satyam International School students.",
  "/student/benefits",
);

const primaryBenefits = [
  {
    icon: Code2,
    eyebrow: "For developers",
    title: "GitHub Student Developer Pack",
    description:
      "Explore GitHub's student developer pack, with coding tools and partner offers for verified students aged 13 or older. GitHub sets eligibility and available offers.",
    points: [
      "GitHub Pro while eligible",
      "Developer tools",
      "Partner learning offers",
    ],
    tone: "violet",
    href: "https://education.github.com/pack/",
    linkLabel: "Explore GitHub's Student Pack",
  },
  {
    icon: Palette,
    eyebrow: "For creators",
    title: "Canva Pro and Education tools",
    description:
      "Create presentations, posters, videos and class projects. Canva Education includes premium classroom features for eligible K–12 students invited by a teacher.",
    points: ["Design templates", "Creative tools", "Classroom collaboration"],
    tone: "amber",
    href: "https://www.canva.com/education/",
    linkLabel: "Explore Canva Education",
  },
  {
    icon: Mail,
    eyebrow: "For school life",
    title: "Student Google Email",
    description:
      "Ask the school about student email access and the right Google account for learning, communication and collaboration. Account setup follows school and age requirements.",
    points: [
      "Student account guidance",
      "Learning and collaboration",
      "School-supported setup",
    ],
    tone: "blue",
    href: "https://support.google.com/edu/classroom/answer/7582372",
    linkLabel: "Google account guidance",
  },
];

const steps = [
  {
    icon: UsersRound,
    title: "Enrol and request",
    description:
      "Be a currently enrolled SIS student and ask the school to join the program.",
  },
  {
    icon: ShieldCheck,
    title: "Verify your identity",
    description:
      "The school confirms your enrolment. A provider may request its own student verification.",
  },
  {
    icon: Mail,
    title: "Receive access details",
    description:
      "Follow the account instructions and invitations shared by the school or provider.",
  },
  {
    icon: Rocket,
    title: "Start exploring",
    description:
      "Use the tools for your learning, creative projects and future-ready skills.",
  },
];

const terms = [
  "The program is for currently enrolled Satyam International School students.",
  "SIS program participation is free during active enrolment; no program fee is charged by the school.",
  "Third-party services set their own eligibility, age requirements, verification, features and offer availability.",
  "Use accounts for personal educational purposes and follow the provider's terms and school guidance.",
  "Keep passwords private. Do not share accounts or access another student's account.",
  "School-supported access ends when enrolment ends. Provider accounts and offers may have separate terms.",
  "The school may update or discontinue program benefits as services and school arrangements change.",
];

export default function StudentBenefitsPage() {
  return (
    <main
      id="main-content"
      className="overflow-hidden bg-[#fffaf6] text-[#10234f]"
    >
      <section className="relative isolate border-b border-orange-100 bg-[radial-gradient(ellipse_at_78%_10%,rgba(255,221,195,.7),transparent_42%),linear-gradient(115deg,#fffaf6_0%,#fff_52%,#fff2e8_100%)]">
        <div
          aria-hidden="true"
          className="absolute -right-36 -top-44 -z-10 size-[34rem] rounded-full border-[42px] border-orange-100/80"
        />
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1.02fr_.98fr] lg:gap-14 lg:px-12 lg:py-20">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-100/80 px-4 py-2 text-sm font-bold text-orange-900">
              <GraduationCap size={19} aria-hidden="true" /> Student Benefits
              Program
            </span>
            <h1 className="mt-6 max-w-3xl text-[clamp(2.8rem,6vw,5rem)] font-black leading-[.98] tracking-[-.055em]">
              Learn More. Get More.
              <span className="mt-2 block text-[#ed570b]">
                Grow Without Limits.
              </span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-700">
              Satyam International School helps students explore learning,
              creativity and productivity tools to build skills for what comes
              next.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/contact/enquiry"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#ed570b] px-6 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#c94d00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10234f]"
              >
                Request access <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <a
                href="#benefits"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#10234f]/25 bg-white/80 px-6 text-sm font-bold text-[#10234f] transition hover:border-orange-400 hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
              >
                Explore benefits
              </a>
            </div>
            <div className="mt-9 grid max-w-xl grid-cols-3 gap-3">
              {[
                {
                  icon: GraduationCap,
                  title: "For SIS students",
                  text: "Active enrolment",
                },
                {
                  icon: Sparkles,
                  title: "No program fee",
                  text: "Free through SIS",
                },
                {
                  icon: Infinity,
                  title: "While enrolled",
                  text: "School-supported access",
                },
              ].map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-orange-100 bg-white/80 p-3 shadow-sm sm:p-4"
                >
                  <span className="grid size-10 place-items-center rounded-full bg-orange-100 text-orange-700">
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  <strong className="mt-3 block text-sm font-extrabold">
                    {title}
                  </strong>
                  <span className="mt-1 block text-xs leading-5 text-slate-600">
                    {text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[620px] lg:max-w-none">
            <div className="absolute -inset-3 rotate-2 rounded-[2rem] bg-gradient-to-br from-orange-300 via-orange-100 to-blue-100" />
            <div className="relative min-h-[360px] overflow-hidden rounded-[1.75rem] border border-white bg-[#142456] shadow-[0_25px_70px_-35px_rgba(16,35,79,.6)] sm:min-h-[470px]">
              <Image
                src="/img/student-leadership-investiture.jpg"
                alt="Satyam International School student leaders at an investiture ceremony"
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 48vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#10234f]/90 via-[#10234f]/10 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-xs font-bold backdrop-blur-sm">
                  <BookOpen size={15} aria-hidden="true" /> Skills for tomorrow
                </span>
                <p className="mb-0 mt-3 max-w-md text-2xl font-extrabold leading-tight sm:text-3xl">
                  Your curiosity can take you further.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="benefits"
        aria-labelledby="benefits-heading"
        className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-18 lg:px-12 lg:py-20"
      >
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-2 text-xs font-extrabold uppercase tracking-[.16em] text-orange-700">
            What you get
          </p>
          <h2
            id="benefits-heading"
            className="m-0 text-3xl font-black tracking-tight sm:text-4xl"
          >
            Tools to help you{" "}
            <span className="text-[#ed570b]">learn and create</span>
          </h2>
          <p className="mb-0 mt-4 text-base leading-7 text-slate-600">
            Explore student tools and services through the school program.
            Access depends on enrolment, provider requirements and availability.
          </p>
        </div>
        <div className="mt-9 grid gap-5 lg:grid-cols-3">
          {primaryBenefits.map(
            ({
              icon: Icon,
              eyebrow,
              title,
              description,
              points,
              tone,
              href,
              linkLabel,
            }) => (
              <article
                key={title}
                className={`flex flex-col rounded-3xl border bg-white p-6 shadow-[0_12px_36px_-30px_rgba(16,35,79,.5)] ${tone === "violet" ? "border-violet-200" : tone === "amber" ? "border-orange-200" : "border-sky-200"}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={`grid size-14 place-items-center rounded-2xl ${tone === "violet" ? "bg-violet-100 text-violet-700" : tone === "amber" ? "bg-orange-100 text-orange-700" : "bg-sky-100 text-sky-700"}`}
                  >
                    <Icon size={28} aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    {eyebrow}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-extrabold tracking-tight">
                  {title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                  {description}
                </p>
                <ul className="mt-4 grid gap-2 rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-slate-700 sm:grid-cols-1">
                  {points.map((point) => (
                    <li key={point} className="flex items-center gap-2">
                      <Check
                        size={16}
                        className="shrink-0 text-orange-600"
                        aria-hidden="true"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-[#c94d00] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                >
                  {linkLabel} <ArrowRight size={16} aria-hidden="true" />
                </a>
              </article>
            ),
          )}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: BookOpen,
              title: "Learning resources",
              text: "Study guides, tutorials and trusted learning resources.",
            },
            {
              icon: Cloud,
              title: "Cloud and coding",
              text: "Discover cloud, coding and project tools when available.",
            },
            {
              icon: Palette,
              title: "Creative projects",
              text: "Make posters, presentations and digital projects.",
            },
            {
              icon: Laptop,
              title: "Productivity tools",
              text: "Organise notes, assignments and collaborative work.",
            },
          ].map(({ icon: Icon, title, text }) => (
            <article
              key={title}
              className="rounded-2xl border border-orange-100 bg-white p-5"
            >
              <Icon size={24} className="text-orange-700" aria-hidden="true" />
              <h3 className="mb-0 mt-3 text-base font-extrabold">{title}</h3>
              <p className="mb-0 mt-2 text-sm leading-6 text-slate-600">
                {text}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        aria-labelledby="access-heading"
        className="bg-[#10234f] text-white"
      >
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-2 text-xs font-extrabold uppercase tracking-[.16em] text-orange-300">
              Simple steps
            </p>
            <h2
              id="access-heading"
              className="m-0 text-3xl font-black tracking-tight sm:text-4xl"
            >
              How to get <span className="text-orange-300">access</span>
            </h2>
            <p className="mb-0 mt-3 text-sm leading-6 text-white/75">
              Start with the school. Some providers may ask you to verify your
              student status separately.
            </p>
          </div>
          <ol className="mt-9 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ icon: Icon, title, description }, index) => (
              <li
                key={title}
                className="relative rounded-2xl border border-white/15 bg-white/[.07] p-5"
              >
                <span className="grid size-12 place-items-center rounded-full bg-orange-400 text-[#10234f]">
                  <Icon size={23} aria-hidden="true" />
                </span>
                <span className="mt-4 block text-xs font-extrabold uppercase tracking-[.12em] text-orange-300">
                  Step {index + 1}
                </span>
                <h3 className="mb-0 mt-1 text-lg font-extrabold">{title}</h3>
                <p className="mb-0 mt-2 text-sm leading-6 text-white/75">
                  {description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-5 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[.85fr_1.15fr] lg:px-12">
        <article className="rounded-3xl border border-orange-200 bg-[linear-gradient(135deg,#fff3e8,#fff)] p-6 sm:p-8">
          <span className="grid size-12 place-items-center rounded-2xl bg-orange-100 text-orange-700">
            <CircleCheck size={27} aria-hidden="true" />
          </span>
          <h2 className="mb-0 mt-4 text-2xl font-black">Who can join?</h2>
          <ul className="mb-0 mt-4 grid list-none gap-3 p-0 text-sm leading-6 text-slate-700">
            {[
              "Currently enrolled students of Satyam International School.",
              "Students who request access through the school and complete required checks.",
              "Students using each service in line with its age, account and eligibility rules.",
              "School-supported access remains free while the student is enrolled.",
            ].map((item) => (
              <li key={item} className="flex gap-2">
                <Check
                  size={17}
                  className="mt-1 shrink-0 text-orange-700"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </article>

        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-2xl bg-blue-50 text-[#10234f]">
              <ShieldCheck size={27} aria-hidden="true" />
            </span>
            <h2 className="m-0 text-2xl font-black">Terms &amp; Conditions</h2>
          </div>
          <ul className="mb-0 mt-5 grid list-none gap-3 p-0 text-sm leading-6 text-slate-700">
            {terms.map((term) => (
              <li key={term} className="flex gap-2">
                <Check
                  size={17}
                  className="mt-1 shrink-0 text-orange-600"
                  aria-hidden="true"
                />
                {term}
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-orange-100 px-6 py-7 sm:flex-row sm:items-center sm:px-9 sm:py-8">
          <div>
            <p className="mb-1 text-xs font-extrabold uppercase tracking-[.14em] text-orange-800">
              Ready to get started?
            </p>
            <h2 className="m-0 text-2xl font-black">
              Ask the school about student access.
            </h2>
            <p className="mb-0 mt-2 text-sm leading-6 text-slate-700">
              Our team can explain the current benefits and how to request them.
            </p>
          </div>
          <Link
            href="/contact/enquiry"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#ed570b] px-6 text-sm font-extrabold text-white transition hover:bg-[#c94d00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10234f]"
          >
            Contact the school <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
        <p className="mx-auto mb-0 mt-5 max-w-4xl text-center text-xs leading-5 text-slate-500">
          GitHub, Canva and Google are third-party services. Their names and
          services belong to their respective owners. SIS does not control
          provider eligibility, offers or service availability.
        </p>
      </section>
    </main>
  );
}
