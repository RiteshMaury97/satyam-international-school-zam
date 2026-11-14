import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Buildings,
  GraduationCap,
  Heartbeat,
  Medal,
  Monitor,
  Plant,
  Rocket,
  ShieldCheck,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";

const highlights = [
  { title: "Quality Education", Icon: GraduationCap, tone: "orange" },
  { title: "Experienced Faculty", Icon: UsersThree, tone: "blue" },
  { title: "Holistic Development", Icon: Plant, tone: "green" },
  { title: "Safe & Secure Campus", Icon: ShieldCheck, tone: "rose" },
  { title: "Co-curricular Excellence", Icon: Medal, tone: "gold" },
  { title: "Modern Infrastructure", Icon: Monitor, tone: "blue" },
];

const facilities = [
  {
    title: "Library",
    description:
      "A welcoming space for reading, research and independent learning.",
    Icon: BookOpen,
  },
  {
    title: "Computer Learning",
    description:
      "Digital learning opportunities that build confidence with technology.",
    Icon: Monitor,
  },
  {
    title: "Science Learning",
    description: "Encouraging curiosity, observation and hands-on exploration.",
    Icon: Rocket,
  },
  {
    title: "Smart Classrooms",
    description:
      "Classroom presentations and digital resources support lessons.",
    Icon: Monitor,
    image: "/img/classroom-presentation.jpg",
  },
  {
    title: "Play & Recreation",
    description: "Time and space for movement, play and outdoor activity.",
    Icon: Plant,
    image: "/img/students-indoor-play-activity.jpg",
  },
  {
    title: "Sports & Activities",
    description:
      "Activities that encourage fitness, teamwork and participation.",
    Icon: Medal,
  },
  {
    title: "School Transport",
    description:
      "For transport availability and routes, please contact the school office.",
    Icon: Buildings,
  },
  {
    title: "Student Wellbeing",
    description:
      "A caring school community that supports students’ health and wellbeing.",
    Icon: Heartbeat,
  },
  {
    title: "Safety & Security",
    description:
      "A safe, respectful environment supported by school guidelines.",
    Icon: ShieldCheck,
  },
  {
    title: "Campus Environment",
    description:
      "A school campus where students can learn, participate and grow.",
    Icon: Plant,
    image: "/img/schoolbuilding/satyam-school-building.jpeg",
  },
];

const reasons = [
  { label: "Child-Centric Approach", Icon: Medal },
  { label: "Focus on Values", Icon: UsersThree },
  { label: "Activity-Based Learning", Icon: Rocket },
  { label: "Academic Excellence", Icon: BookOpen },
  { label: "Care & Support", Icon: Heartbeat },
  { label: "A Nurturing Environment", Icon: Buildings },
];

const toneClasses: Record<string, string> = {
  orange: "bg-[#fff1e8] text-[#e36005]",
  blue: "bg-[#edf4ff] text-[#2773c5]",
  green: "bg-[#eff8eb] text-[#4d8f2c]",
  rose: "bg-[#fff0f0] text-[#d92d20]",
  gold: "bg-[#fff7e5] text-[#df7205]",
};

export function SpecialFeaturesPage() {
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
            <Link href="/about/about-school" className="hover:text-white">
              About Us
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="text-white">
              Special Features
            </span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Special <span className="text-[#ff921f]">Features</span>
          </h1>
          <p className="mt-2 text-base text-white sm:text-lg">
            Our distinctive facilities, infrastructure and learning environment
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <section
          aria-labelledby="features-heading"
          className="rounded-3xl border border-[#f5dfd1] bg-white/80 p-5 shadow-[0_15px_40px_-32px_rgba(227,96,5,.45)] sm:p-7"
        >
          <div className="flex items-start gap-4">
            <Medal
              size={48}
              weight="duotone"
              className="shrink-0 text-[#f47712]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <h2
                id="features-heading"
                className="text-2xl font-bold tracking-tight text-[#101f50] sm:text-3xl"
              >
                Our Special Features
              </h2>
              <div
                aria-hidden="true"
                className="mt-2 h-0.5 w-full bg-gradient-to-r from-[#f47712] to-transparent"
              />
              <p className="mt-3 max-w-5xl text-sm leading-6 text-[#252b4e] sm:text-base">
                Satyam International School aims to provide a modern, supportive
                learning environment with facilities and activities that
                encourage academic, social and personal development.
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {highlights.map(({ title, Icon, tone }) => (
              <div
                key={title}
                className={`rounded-2xl border border-white/80 p-4 text-center shadow-sm ${toneClasses[tone]}`}
              >
                <Icon
                  size={38}
                  weight="duotone"
                  className="mx-auto"
                  aria-hidden="true"
                />
                <h3 className="mt-2 text-sm font-bold leading-5 text-[#101f50]">
                  {title}
                </h3>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="facilities-heading">
          <div className="mb-4 flex items-center gap-3">
            <Buildings
              size={36}
              weight="duotone"
              className="text-[#f47712]"
              aria-hidden="true"
            />
            <h2
              id="facilities-heading"
              className="text-2xl font-bold text-[#101f50] sm:text-3xl"
            >
              Our Facilities &amp; Learning Environment
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {facilities.map(({ title, description, Icon, image }) => (
              <article
                key={title}
                className="overflow-hidden rounded-2xl border border-[#f3d8ca] bg-white shadow-[0_12px_25px_-24px_rgba(227,96,5,.65)]"
              >
                <div className="relative h-36 bg-gradient-to-br from-[#fff0e5] to-[#edf4ff]">
                  {image ? (
                    <Image
                      src={image}
                      alt={
                        title === "Campus Environment"
                          ? "Satyam International School building"
                          : `${title} at Satyam International School`
                      }
                      fill
                      sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 20vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center">
                      <Icon
                        size={48}
                        weight="duotone"
                        className="text-[#e36005]"
                        aria-hidden="true"
                      />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-2">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#fff0e5] text-[#e36005]">
                      <Icon size={22} weight="duotone" aria-hidden="true" />
                    </span>
                    <h3 className="font-bold leading-5 text-[#101f50]">
                      {title}
                    </h3>
                  </div>
                  <p className="mt-2 text-sm leading-5 text-[#38415b]">
                    {description}
                  </p>
                  {title === "School Transport" && (
                    <Link
                      href="/school-info/transport-facility"
                      className="mt-3 inline-flex text-sm font-semibold text-[#c94a00] underline underline-offset-4 hover:text-[#a73b00]"
                    >
                      Transport routes and contact
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-label="Why choose our school"
          className="grid gap-3 rounded-3xl border border-[#f5dfd1] bg-gradient-to-r from-[#fff0e5] via-white to-[#fff0e5] p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 lg:items-center lg:p-5"
        >
          <h2 className="flex items-center gap-3 rounded-2xl bg-[#252b4e] p-4 text-lg font-bold text-white">
            <Plant
              size={40}
              weight="duotone"
              className="shrink-0 text-[#ff921f]"
              aria-hidden="true"
            />
            Why Choose Our School?
          </h2>
          {reasons.map(({ label, Icon }) => (
            <div
              key={label}
              className="flex items-center gap-3 px-2 py-2 text-sm font-semibold text-[#101f50] xl:flex-col xl:text-center"
            >
              <Icon
                size={34}
                weight="duotone"
                className="shrink-0 text-[#f47712]"
                aria-hidden="true"
              />
              <span>{label}</span>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
