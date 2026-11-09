import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle,
  Medal,
  Plant,
  Rocket,
  ShieldCheck,
  Star,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";

const activityAreas = [
  { title: "Sports & Outdoor Games", Icon: Medal },
  { title: "Cultural Programmes", Icon: Star },
  { title: "Music & Dance", Icon: Plant },
  { title: "Indoor Games", Icon: UsersThree },
  { title: "Inter-class Competitions", Icon: CheckCircle },
  { title: "Play & Recreation", Icon: Rocket },
];

const activities = [
  {
    title: "Games & Sports",
    description:
      "Students are encouraged to take part in outdoor games such as cricket, football, badminton, basketball and lawn tennis. Indoor games and friendly competitions support fitness and teamwork.",
    Icon: Medal,
    image: null,
    alt: "",
    tone: "orange",
  },
  {
    title: "Music & Dance",
    description:
      "Music, dance and cultural programmes give students opportunities to practise, perform and share their talents with the school community.",
    Icon: Plant,
    image: "/img/school-annual-day-cultural-performance.jpg",
    alt: "Students performing at a school cultural programme",
    tone: "blue",
  },
  {
    title: "Play & Recreation",
    description:
      "Play activities help children build coordination, confidence and social skills in a positive environment.",
    Icon: Rocket,
    image: "/img/students-indoor-play-activity.jpg",
    alt: "Young students enjoying an indoor play activity",
    tone: "green",
  },
];

const gallery = [
  {
    src: "/img/students-outdoor-water-activity.jpg",
    alt: "Students taking part in an outdoor water activity",
  },
  {
    src: "/img/school-annual-day-cultural-performance.jpg",
    alt: "School annual day cultural performance",
  },
  {
    src: "/img/students-indoor-play-activity.jpg",
    alt: "Students playing together indoors",
  },
];

const toneClasses: Record<string, string> = {
  orange: "bg-gradient-to-r from-[#fff2e9] to-white border-[#f5dfd1]",
  blue: "bg-gradient-to-r from-[#eef5ff] to-white border-[#d8e7fb]",
  green: "bg-gradient-to-r from-[#eff8eb] to-white border-[#dceccd]",
};

export function CoCurricularActivitiesPage() {
  return (
    <main id="main-content" className="bg-[#fff9f6] text-[#101f50]">
      <section className="relative isolate flex min-h-[190px] items-center overflow-hidden bg-[#252b4e] sm:min-h-[215px]">
        <Image
          src="/schoolbuilding/satyam-school-building.jpeg"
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
              href="/school-info/academic-system"
              className="hover:text-white"
            >
              School Info
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="text-white">
              Co-curricular Activities
            </span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Co-curricular <span className="text-[#ff921f]">Activities</span>
          </h1>
          <p className="mt-2 text-base text-white sm:text-lg">
            Beyond academics, towards holistic development
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(310px,.82fr)]">
          <section aria-labelledby="activities-heading">
            <div className="mb-4 flex items-start gap-4 rounded-3xl border border-[#f5dfd1] bg-white/85 p-5 shadow-sm sm:p-6">
              <Rocket
                size={46}
                weight="duotone"
                className="shrink-0 text-[#f47712]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <h2
                  id="activities-heading"
                  className="text-2xl font-bold sm:text-3xl"
                >
                  Our Co-curricular Activities
                </h2>
                <div
                  aria-hidden="true"
                  className="mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
                />
                <p className="mt-3 text-sm leading-6 text-[#252b4e] sm:text-base">
                  Activities beyond the classroom help students discover their
                  interests, practise new skills and grow physically,
                  intellectually, emotionally and socially.
                </p>
              </div>
            </div>
            <div className="space-y-3">
              {activities.map(
                ({ title, description, Icon, image, alt, tone }) => (
                  <article
                    key={title}
                    className={`grid overflow-hidden rounded-2xl border ${toneClasses[tone]} sm:grid-cols-[220px_60px_minmax(0,1fr)]`}
                  >
                    {image ? (
                      <div className="relative h-44 sm:h-full sm:min-h-[150px]">
                        <Image
                          src={image}
                          alt={alt}
                          fill
                          sizes="(max-width: 639px) 100vw, 220px"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="grid h-36 place-items-center bg-[#fff0e5] sm:h-auto">
                        <Icon
                          size={58}
                          weight="duotone"
                          className="text-[#f47712]"
                          aria-hidden="true"
                        />
                      </div>
                    )}
                    <div className="hidden items-center justify-center sm:flex">
                      <span className="grid size-12 place-items-center rounded-xl bg-white/80 text-[#f47712]">
                        <Icon size={30} weight="duotone" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="p-4 sm:pl-2">
                      <div className="flex items-center gap-2 sm:hidden">
                        <Icon
                          size={24}
                          weight="duotone"
                          className="text-[#f47712]"
                          aria-hidden="true"
                        />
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
              aria-labelledby="activity-highlights-heading"
              className="rounded-3xl border border-[#f5dfd1] bg-white/90 p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-center gap-3">
                <Medal
                  size={34}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h2
                  id="activity-highlights-heading"
                  className="text-xl font-bold sm:text-2xl"
                >
                  Our Activity Highlights
                </h2>
              </div>
              <div
                aria-hidden="true"
                className="mb-3 ml-12 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
              />
              <ul className="space-y-1">
                {activityAreas.map(({ title, Icon }) => (
                  <li
                    key={title}
                    className="flex items-center gap-3 rounded-xl px-2 py-2 text-sm font-semibold text-[#17264f]"
                  >
                    <Icon
                      size={25}
                      weight="duotone"
                      className="shrink-0 text-[#f47712]"
                      aria-hidden="true"
                    />
                    {title}
                  </li>
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="activity-gallery-heading"
              className="rounded-3xl border border-[#f5dfd1] bg-white/90 p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-center gap-3">
                <Star
                  size={32}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h2
                  id="activity-gallery-heading"
                  className="text-xl font-bold sm:text-2xl"
                >
                  Activity Gallery
                </h2>
              </div>
              <div
                aria-hidden="true"
                className="mb-4 ml-11 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
              />
              <div className="grid grid-cols-3 gap-2">
                {gallery.map(({ src, alt }) => (
                  <div
                    key={src}
                    className="relative aspect-square overflow-hidden rounded-xl"
                  >
                    <Image
                      src={src}
                      alt={alt}
                      fill
                      sizes="(max-width: 1279px) 30vw, 110px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
              <Link
                href="/sis-memories"
                className="mx-auto mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#f47712] px-5 text-sm font-semibold text-[#e36005] transition hover:bg-[#fff2e9]"
              >
                View More Photos <span aria-hidden="true">→</span>
              </Link>
            </section>
          </aside>
        </div>

        <section className="grid gap-4 rounded-3xl border border-[#f5dfd1] bg-gradient-to-r from-[#fff0e5] via-white to-[#fff0e5] p-5 sm:grid-cols-[220px_1fr] sm:items-center sm:p-6">
          <h2 className="flex items-center gap-3 rounded-2xl bg-[#252b4e] p-4 text-xl font-bold text-white">
            <Star
              size={38}
              weight="duotone"
              className="shrink-0 text-[#ff921f]"
              aria-hidden="true"
            />
            Our Goal
          </h2>
          <p className="text-base font-semibold leading-7 text-[#101f50] sm:text-lg">
            We provide students with opportunities to explore their talents,
            build confidence, develop leadership skills and become well-rounded
            individuals.
          </p>
        </section>
      </div>
    </main>
  );
}
