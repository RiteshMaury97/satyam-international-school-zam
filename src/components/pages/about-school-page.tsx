import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Buildings,
  Diamond,
  GraduationCap,
  Medal,
  Monitor,
  Plant,
  Rocket,
  ShieldCheck,
  Star,
  Target,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";
import type { PageBlock, SchoolPageDocument } from "@/lib/page-content";

function usableText(value: string | undefined): string | null {
  const text = value?.trim();
  if (!text || /^\{\{.*\}\}$/.test(text)) return null;
  return text;
}

function sectionText(
  blocks: PageBlock[],
  section: "vision" | "mission",
): string | null {
  const headingIndex = blocks.findIndex(
    (block) =>
      block.type === "heading" && block.text.toLowerCase().includes(section),
  );
  if (headingIndex < 0) return null;
  for (const block of blocks.slice(headingIndex + 1)) {
    if (block.type === "heading") break;
    if (block.type === "paragraph" || block.type === "richText") {
      const text = usableText(block.text);
      if (text) return text;
    }
  }
  return null;
}

const fallbackIntro =
  "Satyam International School (SIS) is committed to quality education that nurtures intellect, character and creativity. We strive to create a safe, inclusive and stimulating environment where every child can learn, grow and achieve their potential. With a focus on academic learning, values and holistic development, we encourage students to become confident, responsible and compassionate citizens.";

const highlights = [
  { title: "Learning for Life", Icon: UsersThree },
  { title: "Holistic Growth", Icon: GraduationCap },
  { title: "Values & Discipline", Icon: BookOpen },
  { title: "Student Excellence", Icon: Medal },
];

const values = [
  "Integrity & Discipline",
  "Teamwork & Responsibility",
  "Respect & Empathy",
  "Inclusiveness",
  "Excellence in Learning",
  "Service to Society",
];

const strengths = [
  {
    title: "Quality Education",
    description: "A strong academic foundation for lifelong learning.",
    Icon: BookOpen,
  },
  {
    title: "Experienced Faculty",
    description: "Dedicated educators supporting each learner.",
    Icon: UsersThree,
  },
  {
    title: "Holistic Development",
    description: "Academics, sports, arts and life skills.",
    Icon: Plant,
  },
  {
    title: "Safe & Inclusive Campus",
    description: "A caring environment where students can grow.",
    Icon: ShieldCheck,
  },
  {
    title: "Modern Facilities",
    description: "Classrooms and learning resources for exploration.",
    Icon: Monitor,
  },
  {
    title: "Value-Based Learning",
    description: "Building character, ethics and responsibility.",
    Icon: Star,
  },
];

export function AboutSchoolPage({ page }: { page: SchoolPageDocument }) {
  const firstVisionHeading = page.blocks.findIndex(
    (block) =>
      block.type === "heading" && block.text.toLowerCase().includes("vision"),
  );
  const intro =
    page.blocks
      .slice(0, firstVisionHeading < 0 ? undefined : firstVisionHeading)
      .filter(
        (block) => block.type === "paragraph" || block.type === "richText",
      )
      .map((block) => usableText(block.text))
      .filter((text): text is string => Boolean(text))
      .join(" ") || fallbackIntro;
  const vision =
    sectionText(page.blocks, "vision") ??
    "To empower students with knowledge, values and skills to thrive in a changing world.";
  const mission =
    sectionText(page.blocks, "mission") ??
    "To provide learner-centred, value-based education that supports academic growth, creativity, leadership and social responsibility.";
  const title = page.title === "About School" ? "About the School" : page.title;

  return (
    <main id="main-content" className="bg-[#fff9f6] text-[#101f50]">
      <section className="relative isolate flex min-h-[190px] items-center overflow-hidden bg-[#252b4e] sm:min-h-[220px]">
        <Image
          src="/img/schoolbuilding/satyam-school-building.jpeg"
          alt="Satyam International School building"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[center_42%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#11162f]/95 via-[#11162f]/75 to-[#11162f]/10"
        />
        <div
          aria-hidden="true"
          className="absolute -left-28 -top-44 -z-10 size-[29rem] rounded-full border-[18px] border-[#f47712]/85"
        />
        <div className="mx-auto w-full max-w-[1440px] px-5 py-9 sm:px-8 lg:px-12">
          <nav aria-label="Breadcrumb" className="mb-3 text-sm text-white/75">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span className="mx-2">›</span>
            <span>About Us</span>
            <span className="mx-2">›</span>
            <span aria-current="page" className="text-white">
              {title}
            </span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            About the <span className="text-[#ff921f]">School</span>
          </h1>
          <p className="mt-2 text-base text-white sm:text-lg">
            A centre of quality education, holistic development and value-based
            learning.
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-7 px-4 py-7 sm:px-6 lg:px-9 lg:py-9">
        <section
          aria-labelledby="school-introduction"
          className="grid items-center gap-7 lg:grid-cols-[1fr_1.2fr_.95fr] lg:gap-8"
        >
          <div className="relative mx-auto w-full max-w-[510px] p-2 lg:mx-0">
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-[2rem] bg-[#f47712]"
            />
            <Image
              src="/img/schoolbuilding/satyam-school-building.jpeg"
              alt="The Satyam International School campus"
              width={1000}
              height={650}
              className="relative aspect-[1.55] w-full rounded-[2rem] border-[6px] border-white object-cover shadow-lg"
            />
          </div>
          <article>
            <div className="flex items-start gap-4">
              <Buildings
                size={48}
                weight="fill"
                className="mt-1 shrink-0 text-[#f47712]"
                aria-hidden="true"
              />
              <div>
                <h2
                  id="school-introduction"
                  className="text-2xl font-bold tracking-tight sm:text-3xl"
                >
                  Satyam International School
                </h2>
                <p className="mt-1 text-sm font-semibold text-[#e36005]">
                  Zamania, Ghazipur (U.P.) – 232329
                </p>
              </div>
            </div>
            <div
              aria-hidden="true"
              className="my-4 h-px w-full bg-gradient-to-r from-[#e36005] via-[#eadbd4] to-transparent"
            />
            <p className="text-sm leading-6 text-[#252b4e] sm:text-base">
              {intro}
            </p>
            <Link
              href="/contact/contact-us"
              className="mt-4 inline-flex min-h-10 items-center rounded-lg bg-[#fff0e5] px-4 text-sm font-semibold text-[#252b4e] transition hover:text-[#e36005]"
            >
              Get in touch
            </Link>
          </article>
          <div className="grid grid-cols-2 gap-3">
            {highlights.map(({ title: label, Icon }) => (
              <div
                key={label}
                className="flex min-h-28 flex-col items-center justify-center rounded-2xl border border-[#f8e2d6] bg-gradient-to-br from-[#fff4ed] to-white p-4 text-center"
              >
                <Icon
                  size={34}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <p className="mt-2 text-sm font-semibold text-[#252b4e] sm:text-base">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          aria-label="Our vision, mission and values"
          className="grid gap-4 lg:grid-cols-3"
        >
          <article className="relative overflow-hidden rounded-3xl border border-[#f5dfd1] bg-gradient-to-br from-[#fff0e5] to-[#fffaf6] p-5 sm:p-6">
            <Target
              size={48}
              weight="duotone"
              className="float-left mr-3 text-[#f47712]"
              aria-hidden="true"
            />
            <h2 className="text-2xl font-bold">Our Vision</h2>
            <p className="mt-4 text-sm leading-6 text-[#252b4e] sm:text-base">
              {vision}
            </p>
          </article>
          <article className="relative overflow-hidden rounded-3xl border border-[#dbe9fb] bg-gradient-to-br from-[#edf6ff] to-white p-5 sm:p-6">
            <Rocket
              size={48}
              weight="duotone"
              className="float-left mr-3 text-[#f47712]"
              aria-hidden="true"
            />
            <h2 className="text-2xl font-bold">Our Mission</h2>
            <p className="mt-4 text-sm leading-6 text-[#252b4e] sm:text-base">
              {mission}
            </p>
          </article>
          <article className="rounded-3xl border border-[#e7ddf7] bg-gradient-to-br from-[#f7f1ff] to-white p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <Diamond
                size={46}
                weight="duotone"
                className="text-[#8b5cc7]"
                aria-hidden="true"
              />
              <h2 className="text-2xl font-bold">Our Core Values</h2>
            </div>
            <ul className="mt-4 grid gap-x-3 gap-y-2 sm:grid-cols-2">
              {values.map((value) => (
                <li
                  key={value}
                  className="flex items-start gap-2 text-sm leading-5 text-[#252b4e]"
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-[#f47712] text-[10px] font-bold text-white"
                  >
                    ✓
                  </span>
                  {value}
                </li>
              ))}
            </ul>
          </article>
        </section>

        <section aria-labelledby="why-choose-us" className="pb-1">
          <h2
            id="why-choose-us"
            className="text-center text-2xl font-bold tracking-tight sm:text-3xl"
          >
            Why Choose Satyam International School?
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto mt-3 h-1 w-24 rounded-full bg-[#f47712]"
          />
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {strengths.map(({ title: label, description, Icon }) => (
              <article
                key={label}
                className="flex flex-col items-center border-[#f0c8b3] px-3 py-3 text-center sm:border-l"
              >
                <Icon
                  size={38}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h3 className="mt-2 text-sm font-bold text-[#101f50]">
                  {label}
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#252b4e]">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
