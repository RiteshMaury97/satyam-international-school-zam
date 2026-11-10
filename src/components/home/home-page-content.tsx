import Image from "next/image";
import Link from "next/link";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { SchoolGalleryCarousel } from "@/components/home/school-gallery-carousel";
import { ExecutiveLeadership } from "@/components/home/executive-leadership";
import { schoolPartners } from "@/lib/school-partners";
import { getPublicCbseNoticePage } from "@/lib/cbse-notice-data";
import {
  ArrowRight,
  ArrowUpRight,
  BellRinging,
  BookOpenText,
  Buildings,
  ChalkboardTeacher,
  FileText,
  GraduationCap,
  Handshake,
  Trophy,
} from "@phosphor-icons/react/dist/ssr";

const academicLinks = [
  {
    icon: BookOpenText,
    title: "Academic Curriculum",
    action: "Explore learning",
    href: "/school-info/academic-system",
  },
  {
    icon: ChalkboardTeacher,
    title: "Our Faculty",
    action: "Meet our teachers",
    href: "/school-info/staff-detail",
  },
  {
    icon: Buildings,
    title: "Learning Environment",
    action: "Discover our school",
    href: "/about/special-features",
  },
  {
    icon: Trophy,
    title: "School Memories",
    action: "See school life",
    href: "/sis-memories",
  },
  {
    icon: FileText,
    title: "Public Disclosure",
    action: "View details",
    href: "/mandatory-public-disclosure",
  },
  {
    icon: GraduationCap,
    title: "Admissions",
    action: "Apply now",
    href: "/online-admission-form",
  },
];

async function AboutAndNotices() {
  let recentNotices: Awaited<ReturnType<typeof getPublicCbseNoticePage>>["notices"] = [];
  try {
    recentNotices = (await getPublicCbseNoticePage(undefined, 3)).notices;
  } catch {
    // Keep the rest of the homepage available if notice data is temporarily unavailable.
  }

  return (
    <section className="mx-auto grid max-w-[1440px] gap-8 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1fr_1.05fr_1.12fr] lg:items-center lg:gap-9 lg:px-10">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-md">
        <Image
          src="/img/student-leadership-investiture.jpg"
          alt="Student leaders at Satyam International School's investiture ceremony"
          fill
          sizes="(max-width: 1023px) 100vw, 34vw"
          className="object-cover"
        />
      </div>

      <div>
        <p className="mb-2 flex items-center gap-3 text-sm font-bold text-brand-deep">
          <span className="h-1 w-8 rounded-full bg-brand-action" />
          About Our School
        </p>
        <h2 className="m-0 text-3xl font-bold leading-tight tracking-tight text-brand-deep sm:text-4xl">
          Satyam International School
        </h2>
        <p className="mt-4 text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
          We are committed to providing holistic education that blends academic
          excellence with moral values, creativity and compassion. Our aim is to
          empower each student to achieve their best and contribute positively
          to society.
        </p>
        <Link
          href="/about/about-school"
          className="btn btn-primary mt-5 min-h-10 rounded-full px-5"
        >
          Read More <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>

      <aside
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_40px_-26px_rgba(37,43,78,.4)] sm:p-6"
        aria-labelledby="notice-board-heading"
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="notice-board-heading"
            className="m-0 flex items-center gap-2 text-xl font-bold text-brand-deep sm:text-2xl"
          >
            <BellRinging
              size={23}
              aria-hidden="true"
              className="text-brand-action"
            />
            Notice Board
          </h2>
          <Link
            href="/cbse-notices"
            className="shrink-0 text-xs font-bold text-brand-action hover:underline sm:text-sm"
          >
            View All{" "}
            <ArrowRight size={15} aria-hidden="true" className="ml-1 inline" />
          </Link>
        </div>
        <div className="mt-5 min-h-28 rounded-xl bg-background-secondary p-4">
          {recentNotices.length ? (
            <ul className="m-0 list-none space-y-3 p-0">
              {recentNotices.map((notice) => (
                <li key={notice.id}>
                  <Link
                    href={`/cbse-notices/${notice.id}`}
                    className="flex items-start gap-3 rounded-lg p-1 hover:bg-white"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-brand-action">
                      <BellRinging size={18} aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block line-clamp-2 text-sm font-semibold leading-5 text-brand-deep">
                        {notice.title}
                      </span>
                      <span className="mt-1 block text-xs text-text-muted">
                        {notice.publicationDate ?? "CBSE notice"}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex min-h-20 items-center gap-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-brand-action">
                <BellRinging size={21} aria-hidden="true" />
              </span>
              <div>
                <p className="m-0 text-sm font-semibold text-brand-deep">
                  CBSE announcements
                </p>
                <p className="mb-0 mt-1 text-xs leading-5 text-text-muted">
                  Official notices and circulars from CBSE.
                </p>
              </div>
            </div>
          )}
        </div>
        <Link
          href="/cbse-notices"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-action hover:text-brand-french"
        >
          Visit the Notice Board <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </aside>
    </section>
  );
}

function SchoolPartners() {
  return (
    <section
      id="our-partners"
      className="relative isolate overflow-hidden bg-transparent px-5 py-14 text-text-primary sm:px-8 sm:py-20"
      aria-labelledby="partners-heading"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 bottom-0 -z-10 h-64 w-[120%] rotate-[-8deg] rounded-[50%] border-t-2 border-orange-500/70 shadow-[0_-18px_50px_-25px_rgba(227,96,5,.75)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 top-24 -z-10 size-28 bg-[radial-gradient(#CE7653_1.5px,transparent_1.5px)] bg-[size:22px_22px] opacity-50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-8 top-36 -z-10 size-24 bg-[radial-gradient(#CE7653_1.5px,transparent_1.5px)] bg-[size:22px_22px] opacity-40"
      />
      <div className="mx-auto max-w-[1340px]">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/80 bg-transparent px-5 py-2 text-sm font-semibold text-brand-action shadow-[0_0_24px_rgba(227,96,5,.16)]">
            <Handshake
              size={19}
              aria-hidden="true"
              className="text-orange-400"
            />
            Our Partners
          </span>
          <h2
            id="partners-heading"
            className="mt-4 text-3xl font-bold leading-tight tracking-tight text-text-primary sm:text-4xl lg:text-5xl"
          >
            Our Trusted{" "}
            <span className="text-brand-action">Partner Institutions</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
            A strong network of institutions working together for quality
            education, skill development, and holistic student growth.
          </p>
          <span
            aria-hidden="true"
            className="mx-auto mt-6 block h-1 w-28 rounded-full bg-gradient-to-r from-orange-700 via-orange-400 to-orange-700"
          />
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:items-center">
          {schoolPartners.map((partner) => (
            <article
              key={partner.slug}
              className={`group relative isolate flex min-h-[430px] flex-col items-center overflow-hidden rounded-[28px] border border-orange-200/80 bg-[linear-gradient(145deg,#FFFFFF_0%,#FAF3F0_70%,#F7CCAC_100%)] px-5 py-7 text-center text-slate-950 shadow-[0_18px_50px_-32px_rgba(227,96,5,.65)] transition duration-300 hover:-translate-y-1 hover:border-orange-400 hover:shadow-[0_25px_60px_-28px_rgba(227,96,5,.55)] sm:min-h-[480px] sm:px-7 sm:py-8 ${partner.slug === "buddham-sharanam-mahavidyalaya" ? "border-2 border-orange-500 shadow-[0_0_0_1px_rgba(227,96,5,.45),0_22px_65px_-24px_rgba(227,96,5,.55)] lg:-translate-y-1" : ""}`}
            >
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 -z-10 size-28 -translate-x-10 -translate-y-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-100 opacity-70 blur-sm"
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-10 left-1/2 -z-10 h-20 w-[130%] -translate-x-1/2 rounded-[50%] bg-orange-200/45"
              />
              <div className="relative grid size-52 shrink-0 place-items-center overflow-hidden rounded-full bg-white p-3 shadow-inner ring-1 ring-orange-100 sm:size-60">
                <Image
                  src={partner.logo}
                  alt={partner.alt}
                  fill
                  sizes="(max-width: 639px) 208px, 240px"
                  className="rounded-full object-contain p-2"
                />
              </div>
              <h3 className="mt-5 min-h-14 max-w-[18rem] text-xl font-bold leading-7 tracking-tight text-slate-950 sm:text-2xl">
                {partner.name}
              </h3>
              <Link
                href={partner.href}
                aria-label={`Visit ${partner.fullName}`}
                className="mt-auto inline-flex min-h-12 min-w-52 items-center justify-center rounded-full bg-gradient-to-r from-orange-600 to-orange-700 px-6 text-sm font-semibold text-white visited:text-white hover:text-white shadow-md shadow-orange-900/20 transition hover:from-orange-500 hover:to-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300"
              >
                Visit Partner{" "}
                <ArrowUpRight size={18} aria-hidden="true" className="ml-2" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AcademicInformation() {
  return (
    <section
      className="relative overflow-hidden bg-[linear-gradient(135deg,#FAF3F0_0%,#FDF9F7_55%,#F7CCAC_100%)] px-5 py-12 sm:px-8 sm:py-16"
      aria-labelledby="academic-info-heading"
    >
      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="text-center">
          <h2
            id="academic-info-heading"
            className="m-0 text-3xl font-bold tracking-tight text-brand-deep sm:text-4xl"
          >
            Explore Academic Information
          </h2>
          <p className="mb-0 mt-2 text-sm text-text-secondary sm:text-base">
            Discover what makes our academic programme exceptional
          </p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {academicLinks.map(({ icon: Icon, title, action, href }) => (
            <Link
              key={title}
              href={href}
              className="group flex min-h-36 flex-col items-center justify-center rounded-2xl border border-white bg-white/95 p-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <Icon
                size={30}
                aria-hidden="true"
                className="text-brand-french transition group-hover:text-brand-action"
              />
              <strong className="mt-3 text-sm font-bold leading-5 text-brand-deep">
                {title}
              </strong>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-action">
                {action}
                <ArrowRight size={13} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="absolute -bottom-16 -left-14 size-44 rounded-full border-[18px] border-brand-action/15"
      />
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-16 size-56 rounded-full border-[22px] border-brand-action/10"
      />
    </section>
  );
}

export async function HomePageContent() {
  return (
    <main
      id="main-content"
      className="overflow-hidden bg-white text-text-primary"
    >
      <HeroCarousel />
      <AboutAndNotices />
      <ExecutiveLeadership />
      <SchoolPartners />
      <SchoolGalleryCarousel />
      <AcademicInformation />
    </main>
  );
}
