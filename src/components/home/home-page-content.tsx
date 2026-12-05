import Image from "next/image";
import Link from "next/link";
import { HeroCarousel } from "@/components/home/hero-carousel";
import { SchoolGalleryCarousel } from "@/components/home/school-gallery-carousel";
import { ExecutiveLeadership } from "@/components/home/executive-leadership";
import { schoolPartners } from "@/lib/school-partners";
import { getPublicCbseNoticePage } from "@/lib/cbse-notice-data";
import { getPublicNotices } from "@/lib/school-calendar-data";
import { getAdmissionSession } from "@/lib/admission-session";
import { formatSchoolDate } from "@/lib/format/date";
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
    href: "/teachers",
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
  let recentNotices: Awaited<
    ReturnType<typeof getPublicCbseNoticePage>
  >["notices"] = [];
  let recentSchoolNotices: Awaited<ReturnType<typeof getPublicNotices>> = [];
  try {
    recentNotices = (await getPublicCbseNoticePage(undefined, 3)).notices;
  } catch {
    // Keep the rest of the homepage available if notice data is temporarily unavailable.
  }
  try {
    recentSchoolNotices = (await getPublicNotices()).slice(0, 3);
  } catch {
    // Keep the rest of the homepage available if notice data is temporarily unavailable.
  }

  return (
    <section className="relative left-1/2 mx-0 grid w-screen max-w-none -translate-x-1/2 grid-cols-1 gap-7 px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
      <article className="relative isolate grid w-full min-w-0 overflow-hidden rounded-[2rem] border border-orange-100 bg-[linear-gradient(120deg,#fffaf4_0%,#fff_55%,#fff2e4_100%)] p-4 shadow-[0_24px_60px_-36px_rgba(20,43,80,.38)] sm:p-6 lg:grid-cols-[.92fr_1.18fr] lg:items-center lg:gap-10 lg:p-8">
        <div
          aria-hidden="true"
          className="absolute right-8 top-8 -z-10 hidden grid-cols-4 gap-3 text-orange-200 sm:grid"
        >
          {Array.from({ length: 16 }, (_, index) => (
            <span
              key={index}
              className="size-2.5 rounded-full bg-orange-200/70"
            />
          ))}
        </div>
        <div className="relative mx-2 my-2 aspect-[4/3] overflow-hidden rounded-[2rem] border-[5px] border-white shadow-[0_0_0_6px_#f97316,0_18px_36px_-18px_rgba(15,35,70,.5)] sm:mx-4 lg:mx-3 lg:my-3">
          <Image
            src="/img/student-leadership-investiture.jpg"
            alt="Student leaders at Satyam International School's investiture ceremony"
            fill
            sizes="(max-width: 1023px) 100vw, 42vw"
            className="object-cover"
          />
        </div>

        <div className="relative px-2 py-5 sm:px-4 lg:px-2 lg:py-8">
          <div className="mb-6 inline-flex items-center gap-3 rounded-full bg-orange-100/80 px-5 py-3 text-lg font-semibold text-brand-deep sm:text-xl">
            <GraduationCap
              size={34}
              weight="fill"
              className="text-orange-600"
              aria-hidden="true"
            />
            About Our School
          </div>
          <BookOpenText
            size={130}
            weight="duotone"
            aria-hidden="true"
            className="pointer-events-none absolute right-20 top-1 -z-10 hidden text-orange-200/55 xl:block"
          />
          <h2 className="m-0 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-[-.04em] text-[#10284f] sm:text-5xl lg:text-6xl">
            Satyam <span className="text-orange-600">International</span> School
          </h2>
          <div className="my-5 flex items-center gap-2" aria-hidden="true">
            <span className="h-1.5 w-16 rounded-full bg-orange-500" />
            <span className="h-1.5 w-24 rounded-full bg-[#10284f]" />
            <span className="h-1.5 w-16 rounded-full bg-slate-300" />
          </div>
          <p className="m-0 max-w-3xl text-base leading-7 text-[#19345b] sm:text-lg sm:leading-8">
            <strong>Satyam International School</strong>, Lodipur, Zamania,
            Ghazipur (U.P.), is committed to providing quality{" "}
            <strong>education</strong>, fostering values, and building a
            brighter future for every student.
          </p>
          <Link
            href="/about/about-school"
            className="mt-6 inline-flex min-h-14 items-center gap-4 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-7 text-lg font-bold text-white shadow-[0_12px_24px_-12px_rgba(234,88,12,.8)] transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600"
          >
            Know More <ArrowRight size={22} aria-hidden="true" />
          </Link>
          <Buildings
            size={150}
            weight="duotone"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 right-2 -z-10 hidden text-orange-100 sm:block"
          />
        </div>
      </article>

      <div
        className="grid gap-4 sm:grid-cols-2 lg:col-span-3"
        aria-label="Notice boards"
      >
        <NoticeBoardPreview
          title="School Notice Board"
          description="Announcements, letters and documents published by Satyam International School."
          badge="School"
          href="/notices"
          notices={recentSchoolNotices.map((notice) => ({
            id: notice.id,
            title: notice.title,
            date: notice.date,
            eventDate: notice.eventDate,
          }))}
        />
        <NoticeBoardPreview
          title="CBSE Notice Board"
          description="Official circulars and announcements published by the Central Board of Secondary Education."
          badge="CBSE"
          href="/cbse-notices"
          notices={recentNotices.map((notice) => ({
            id: notice.id,
            title: notice.title,
            date: notice.publicationDate ?? "",
          }))}
        />
      </div>
    </section>
  );
}

function NoticeBoardPreview({
  title,
  description,
  badge,
  href,
  notices,
}: {
  title: string;
  description: string;
  badge: "School" | "CBSE";
  href: string;
  notices: { id: string; title: string; date: string; eventDate?: string }[];
}) {
  return (
    <aside
      className="rounded-2xl border border-orange-200 bg-white p-5 shadow-[0_12px_40px_-26px_rgba(37,43,78,.4)] sm:p-6"
      aria-label={title}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${badge === "School" ? "bg-orange-100 text-orange-800" : "bg-blue-100 text-blue-800"}`}
          >
            {badge}
          </span>
          <h2 className="mt-3 text-xl font-bold text-brand-deep">{title}</h2>
        </div>
        <Link
          href={href}
          className="shrink-0 text-xs font-bold text-brand-action hover:underline sm:text-sm"
        >
          View all{" "}
          <ArrowRight size={15} className="ml-1 inline" aria-hidden="true" />
        </Link>
      </div>
      <p className="mt-2 min-h-10 text-sm leading-5 text-text-secondary">
        {description}
      </p>
      <div className="mt-3 rounded-xl bg-background-secondary p-3">
        {notices.length ? (
          <ul className="m-0 list-none space-y-2 p-0">
            {notices.slice(0, 3).map((notice) => (
              <li key={notice.id}>
                <Link
                  href={badge === "CBSE" ? `/cbse-notices/${notice.id}` : href}
                  className="flex items-start gap-2 rounded-lg p-2 hover:bg-white"
                >
                  <BellRinging
                    size={17}
                    className="mt-0.5 shrink-0 text-brand-action"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block line-clamp-2 text-sm font-semibold leading-5 text-brand-deep">
                      {notice.title}
                    </span>
                    {notice.date && (
                      <span className="mt-1 block text-xs text-text-muted">
                        Publish date: {formatSchoolDate(notice.date)}
                      </span>
                    )}
                    {notice.eventDate && (
                      <span className="block text-xs font-semibold text-brand-action">
                        Event date: {formatSchoolDate(notice.eventDate)}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 py-4 text-sm text-text-muted">
            New {badge.toLowerCase()} notices will appear here when published.
          </p>
        )}
      </div>
      <Link
        href={href}
        className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-action hover:text-brand-french"
      >
        Open {badge} notice board <ArrowRight size={16} aria-hidden="true" />
      </Link>
    </aside>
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
  const admissionSession = getAdmissionSession();
  return (
    <main
      id="main-content"
      className="overflow-hidden bg-white text-text-primary"
    >
      <HeroCarousel />
      <section
        aria-labelledby="admissions-counter-heading"
        className="relative border-y border-orange-200 bg-[linear-gradient(110deg,#fff7ef_0%,#fff_48%,#fff1e4_100%)] px-5 py-7 sm:px-8 lg:px-10"
      >
        <div className="mx-auto grid max-w-[1440px] gap-5 md:grid-cols-[1.05fr_1fr_1.15fr_auto] md:items-center">
          <div>
            <p className="mb-1 text-xs font-extrabold uppercase tracking-[0.18em] text-brand-action">
              Now welcoming new students
            </p>
            <h2
              id="admissions-counter-heading"
              className="m-0 text-2xl font-black tracking-tight text-brand-deep sm:text-3xl"
            >
              Admissions Open
            </h2>
          </div>
          <div className="border-l-2 border-orange-300 pl-4">
            <p className="m-0 text-xs font-bold uppercase tracking-wider text-text-muted">
              Academic session
            </p>
            <p className="mb-0 mt-1 text-2xl font-extrabold text-brand-deep">
              {admissionSession}
            </p>
          </div>
          <div className="border-l-2 border-orange-300 pl-4">
            <p className="m-0 text-xs font-bold uppercase tracking-wider text-text-muted">
              Classes
            </p>
            <p className="mb-0 mt-1 text-lg font-extrabold text-brand-deep">
              Nursery to IX &amp; XI
            </p>
          </div>
          <Link
            href="/contact/enquiry"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-brand-action px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-french focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
          >
            Enquire now <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <AboutAndNotices />
      <ExecutiveLeadership />
      <SchoolPartners />
      <SchoolGalleryCarousel />
      <AcademicInformation />
    </main>
  );
}
