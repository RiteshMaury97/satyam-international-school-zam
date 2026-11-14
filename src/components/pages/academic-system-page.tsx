import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle,
  GraduationCap,
  Medal,
  Monitor,
  Plant,
  Rocket,
  ShieldCheck,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";

const highlights = [
  "Computer education from Class 1",
  "Student leadership through the School Cabinet",
  "Class monitors and sub-monitors",
  "Multiple co-curricular clubs",
  "Continuous and holistic assessment",
  "Parent–teacher interaction",
];

const programs = [
  {
    title: "Computer Education",
    description:
      "Computer education begins from Class 1. Students build digital confidence through guided computer learning.",
    image: "/img/classroom-presentation.jpg",
    alt: "Students learning with classroom presentation technology",
    Icon: Monitor,
    tone: "orange",
  },
  {
    title: "School Cabinet",
    description:
      "Student leaders take responsibility as prefects and cabinet members, supporting a positive school community.",
    image: "/img/student-leadership-investiture.jpg",
    alt: "Student leadership investiture at school",
    Icon: UsersThree,
    tone: "blue",
  },
  {
    title: "Class Monitors",
    description:
      "Class monitors and sub-monitors help maintain order and encourage responsibility among classmates.",
    image: "/img/teacher-supporting-young-student.jpg",
    alt: "Teacher supporting a student in class",
    Icon: ShieldCheck,
    tone: "green",
  },
  {
    title: "Clubs & Activities",
    description:
      "Literary, science, music, art, nature, dance and environmental activities encourage students to explore their interests.",
    image: "/img/students-classroom-activity.jpg",
    alt: "Students taking part in a classroom activity",
    Icon: Plant,
    tone: "purple",
  },
  {
    title: "Assessment & Progress",
    description:
      "Student progress is reviewed throughout the year. Parent–teacher conversations help families and staff support each learner.",
    image: "/img/students-classroom-learning.jpg",
    alt: "Students engaged in classroom learning",
    Icon: BookOpen,
    tone: "rose",
  },
];

const showcases = [
  { title: "Student Clubs", value: "Co-curricular", Icon: UsersThree },
  { title: "Computer Learning", value: "From Class 1", Icon: Monitor },
  { title: "Family Meetings", value: "Parent–Teacher", Icon: Medal },
];

const toneClasses: Record<string, string> = {
  orange: "bg-[#fff1e8] text-[#e36005]",
  blue: "bg-[#edf4ff] text-[#2773c5]",
  green: "bg-[#eff8eb] text-[#4d8f2c]",
  purple: "bg-[#f5efff] text-[#8b36c7]",
  rose: "bg-[#fff0f0] text-[#d92d20]",
};

export function AcademicSystemPage() {
  return (
    <main id="main-content" className="bg-[#fff9f6] text-[#101f50]">
      <section className="relative isolate flex min-h-[190px] items-center overflow-hidden bg-[#252b4e] sm:min-h-[215px]">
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
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#11162f]/95 via-[#11162f]/75 to-[#11162f]/10"
        />
        <div
          aria-hidden="true"
          className="absolute -left-28 -top-44 -z-10 size-[29rem] rounded-full border-[18px] border-[#f47712]/85"
        />
        <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex flex-wrap items-center gap-2 text-sm text-white/80"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span aria-hidden="true">›</span>
            <Link
              href="/school-info/admission-procedure"
              className="hover:text-white"
            >
              School Info
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="text-white">
              Academic System
            </span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Academic <span className="text-[#ff921f]">System</span>
          </h1>
          <p className="mt-2 max-w-2xl text-base text-white sm:text-lg">
            Our teaching and learning approach, activities and evaluation
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.85fr)_minmax(300px,.8fr)]">
          <section aria-labelledby="academic-system-heading">
            <div className="mb-4 flex items-start gap-4 rounded-3xl border border-[#f5dfd1] bg-white/85 p-5 shadow-sm sm:p-6">
              <BookOpen
                size={46}
                weight="duotone"
                className="shrink-0 text-[#f47712]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <h2
                  id="academic-system-heading"
                  className="text-2xl font-bold sm:text-3xl"
                >
                  Our Academic System
                </h2>
                <div
                  aria-hidden="true"
                  className="mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
                />
                <p className="mt-3 text-sm leading-6 text-[#252b4e] sm:text-base">
                  Satyam International School follows a structured and holistic
                  academic approach that brings classroom learning together with
                  student leadership, co-curricular participation and regular
                  review of student progress.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {programs.map(
                ({ title, description, image, alt, Icon, tone }) => (
                  <article
                    key={title}
                    className={`grid overflow-hidden rounded-2xl border border-[#f3ded3] sm:grid-cols-[180px_56px_minmax(0,1fr)] ${toneClasses[tone]}`}
                  >
                    <div className="relative h-40 sm:h-full sm:min-h-[116px]">
                      {image && (
                        <Image
                          src={image}
                          alt={alt}
                          fill
                          sizes="(max-width: 639px) 100vw, 180px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="hidden items-center justify-center sm:flex">
                      <span className="grid size-11 place-items-center rounded-xl bg-white/80">
                        <Icon size={28} weight="duotone" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="p-4 sm:pl-2">
                      <div className="flex items-center gap-2 sm:hidden">
                        <Icon size={25} weight="duotone" aria-hidden="true" />
                        <h3 className="text-lg font-bold">{title}</h3>
                      </div>
                      <h3 className="hidden text-xl font-bold sm:block">
                        {title}
                      </h3>
                      <p className="mt-1 text-sm leading-5 text-[#17264f] sm:text-[15px] sm:leading-6">
                        {description}
                      </p>
                    </div>
                  </article>
                ),
              )}
            </div>
          </section>

          <aside className="space-y-5">
            <section
              aria-labelledby="academic-highlights-heading"
              className="rounded-3xl border border-[#f5dfd1] bg-gradient-to-br from-[#fff5ed] to-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-center gap-3">
                <Medal
                  size={34}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h2
                  id="academic-highlights-heading"
                  className="text-xl font-bold sm:text-2xl"
                >
                  Key Highlights
                </h2>
              </div>
              <div
                aria-hidden="true"
                className="mb-4 ml-12 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
              />
              <ul className="space-y-3">
                {highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-3 text-sm font-semibold leading-5 text-[#17264f]"
                  >
                    <CheckCircle
                      size={21}
                      weight="fill"
                      className="mt-0.5 shrink-0 text-[#f47712]"
                      aria-hidden="true"
                    />
                    {highlight}
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="academic-showcase-heading"
              className="rounded-3xl border border-[#f5dfd1] bg-gradient-to-br from-[#fff5ed] to-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-center gap-3">
                <GraduationCap
                  size={34}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h2
                  id="academic-showcase-heading"
                  className="text-xl font-bold sm:text-2xl"
                >
                  Academic Showcase
                </h2>
              </div>
              <div
                aria-hidden="true"
                className="mb-4 ml-12 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
              />
              <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                {showcases.map(({ title, value, Icon }) => (
                  <article
                    key={title}
                    className="rounded-2xl border border-[#fae4d8] bg-white/80 p-4 text-center"
                  >
                    <Icon
                      size={32}
                      weight="duotone"
                      className="mx-auto text-[#f47712]"
                      aria-hidden="true"
                    />
                    <h3 className="mt-2 text-lg font-bold">{value}</h3>
                    <p className="text-xs font-medium text-[#596174]">
                      {title}
                    </p>
                  </article>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-center gap-3 rounded-2xl bg-[#fff0e5] p-4 text-sm font-semibold text-[#6b3d17]">
                <Rocket
                  size={26}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                Learning through participation and discovery
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}
