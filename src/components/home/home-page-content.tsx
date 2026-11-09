import Image from "next/image";
import Link from "next/link";
import { schoolPartners } from "@/lib/school-partners";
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
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";

const gallery = [
  {
    src: "/img/independence-day-school-performance.jpg",
    alt: "Students taking part in a school performance for Independence Day",
    title: "Celebrating our nation",
  },
  {
    src: "/img/student-cultural-program-wide.jpg",
    alt: "Students performing together in a colourful cultural programme",
    title: "A celebration of culture",
  },
  {
    src: "/img/student-leadership-investiture.jpg",
    alt: "Student leaders wearing their sashes at the school investiture ceremony",
    title: "Student leadership",
  },
  {
    src: "/img/school-community-ceremony.jpg",
    alt: "School staff and community members gathered for a school ceremony",
    title: "Our school community",
  },
  {
    src: "/img/school-festival-celebration.jpg",
    alt: "Families and staff celebrating together at a school festival",
    title: "Shared celebrations",
  },
];

const academicLinks = [
  { icon: BookOpenText, title: "Academic Curriculum", action: "Explore learning", href: "/school-info/academic-system" },
  { icon: ChalkboardTeacher, title: "Our Faculty", action: "Meet our teachers", href: "/school-info/staff-detail" },
  { icon: Buildings, title: "Learning Environment", action: "Discover our school", href: "/about/special-features" },
  { icon: Trophy, title: "School Memories", action: "See school life", href: "/sis-memories" },
  { icon: FileText, title: "Public Disclosure", action: "View details", href: "/mandatory-public-disclosure" },
  { icon: GraduationCap, title: "Admissions", action: "Apply now", href: "/online-admission-form" },
];

function Hero() {
  return (
    <section className="relative isolate flex min-h-[500px] items-center overflow-hidden bg-brand-deep text-white sm:min-h-[570px] lg:min-h-[610px]">
      <Image
        src="/img/school-community-ceremony-wide.jpg"
        alt="Students, staff and families gathered at Satyam International School"
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover object-center"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(3,20,53,.96)_0%,rgba(3,35,77,.86)_35%,rgba(3,45,85,.30)_72%,rgba(3,20,53,.12)_100%)]" />
      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
        <div className="max-w-[670px]">
          <p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-brand-frosted-2 sm:text-sm">Satyam International School · Lodipur, Zamania</p>
          <h1 className="m-0 text-[clamp(2.8rem,6vw,5rem)] font-bold leading-[1.02] tracking-[-.045em]">
            Inspiring Minds,<br />Building <span className="text-brand-accent">Futures.</span>
          </h1>
          <p className="mt-6 max-w-[580px] text-base leading-7 text-white/90 sm:text-lg sm:leading-8">
            At Satyam International School, we nurture talent, instill values and prepare our students for a brighter tomorrow.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/about/about-school" className="btn btn-primary min-h-12 rounded-full px-6">
              Explore Our School <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/online-admission-form" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/80 px-6 text-sm font-semibold text-white transition hover:bg-white hover:text-brand-deep">
              Online Admission
            </Link>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
        <span className="size-2.5 rounded-full bg-white" /><span className="size-2.5 rounded-full border border-white/80" /><span className="size-2.5 rounded-full border border-white/80" />
      </div>
    </section>
  );
}

function AboutAndNotices() {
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
        <p className="mb-2 flex items-center gap-3 text-sm font-bold text-brand-deep"><span className="h-1 w-8 rounded-full bg-brand-action" />About Our School</p>
        <h2 className="m-0 text-3xl font-bold leading-tight tracking-tight text-brand-deep sm:text-4xl">Satyam International School</h2>
        <p className="mt-4 text-sm leading-6 text-text-secondary sm:text-base sm:leading-7">
          We are committed to providing holistic education that blends academic excellence with moral values, creativity and compassion. Our aim is to empower each student to achieve their best and contribute positively to society.
        </p>
        <Link href="/about/about-school" className="btn btn-primary mt-5 min-h-10 rounded-full px-5">
          Read More <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>

      <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_12px_40px_-26px_rgba(3,62,138,.4)] sm:p-6" aria-labelledby="notice-board-heading">
        <div className="flex items-center justify-between gap-4">
          <h2 id="notice-board-heading" className="m-0 flex items-center gap-2 text-xl font-bold text-brand-deep sm:text-2xl">
            <BellRinging size={23} aria-hidden="true" className="text-brand-action" />Notice Board
          </h2>
          <Link href="/notices" className="shrink-0 text-xs font-bold text-brand-action hover:underline sm:text-sm">View All <ArrowRight size={15} aria-hidden="true" className="ml-1 inline" /></Link>
        </div>
        <div className="mt-5 flex min-h-28 items-center gap-4 rounded-xl bg-background-secondary p-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-brand-action"><BellRinging size={21} aria-hidden="true" /></span>
          <div>
            <p className="m-0 text-sm font-semibold text-brand-deep">School announcements</p>
            <p className="mb-0 mt-1 text-xs leading-5 text-text-muted">New notices and important updates will appear here.</p>
          </div>
        </div>
        <Link href="/notices" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand-action hover:text-brand-french">Visit the Notice Board <ArrowRight size={16} aria-hidden="true" /></Link>
      </aside>
    </section>
  );
}

function SchoolPartners() {
  return (
    <section id="our-partners" className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_top,#29130d_0%,#120d0f_45%,#090a12_100%)] px-5 py-14 text-white sm:px-8 sm:py-20" aria-labelledby="partners-heading">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 bottom-0 -z-10 h-64 w-[120%] rotate-[-8deg] rounded-[50%] border-t-2 border-orange-500/70 shadow-[0_-18px_50px_-25px_rgba(249,115,22,.75)]" />
      <div aria-hidden="true" className="pointer-events-none absolute right-8 top-24 -z-10 size-28 bg-[radial-gradient(#a43d0c_1.5px,transparent_1.5px)] bg-[size:22px_22px] opacity-50" />
      <div aria-hidden="true" className="pointer-events-none absolute left-8 top-36 -z-10 size-24 bg-[radial-gradient(#a43d0c_1.5px,transparent_1.5px)] bg-[size:22px_22px] opacity-40" />
      <div className="mx-auto max-w-[1340px]">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/80 bg-orange-950/40 px-5 py-2 text-sm font-semibold text-orange-100 shadow-[0_0_24px_rgba(249,115,22,.16)]">
            <Handshake size={19} aria-hidden="true" className="text-orange-400" />Our Partners
          </span>
          <h2 id="partners-heading" className="mt-4 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
            Our Trusted <span className="text-orange-500">Partner Institutions</span>
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-white/70 sm:text-base sm:leading-7">
            A strong network of institutions working together for quality education, skill development, and holistic student growth.
          </p>
          <span aria-hidden="true" className="mx-auto mt-6 block h-1 w-28 rounded-full bg-gradient-to-r from-orange-700 via-orange-400 to-orange-700" />
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:items-center">
          {schoolPartners.map((partner) => (
            <article key={partner.slug} className={`group relative isolate flex min-h-[430px] flex-col items-center overflow-hidden rounded-[28px] border border-orange-200/80 bg-[linear-gradient(145deg,#fffaf7_0%,#fff1e9_70%,#ffe9db_100%)] px-5 py-7 text-center text-slate-950 shadow-[0_18px_50px_-32px_rgba(249,115,22,.65)] transition duration-300 hover:-translate-y-1 hover:border-orange-400 hover:shadow-[0_25px_60px_-28px_rgba(249,115,22,.55)] sm:min-h-[480px] sm:px-7 sm:py-8 ${partner.slug === "buddham-sharanam-mahavidyalaya" ? "border-2 border-orange-500 shadow-[0_0_0_1px_rgba(249,115,22,.45),0_22px_65px_-24px_rgba(249,115,22,.55)] lg:-translate-y-1" : ""}`}>
              <span aria-hidden="true" className="absolute left-0 top-0 -z-10 size-28 -translate-x-10 -translate-y-10 rounded-full bg-gradient-to-br from-orange-400 to-orange-100 opacity-70 blur-sm" />
              <span aria-hidden="true" className="absolute -bottom-10 left-1/2 -z-10 h-20 w-[130%] -translate-x-1/2 rounded-[50%] bg-orange-200/45" />
              <div className="relative grid size-52 shrink-0 place-items-center overflow-hidden rounded-full bg-white p-3 shadow-inner ring-1 ring-orange-100 sm:size-60">
                <Image src={partner.logo} alt={partner.alt} fill sizes="(max-width: 639px) 208px, 240px" className="rounded-full object-contain p-2" />
              </div>
              <h3 className="mt-5 min-h-14 max-w-[18rem] text-xl font-bold leading-7 tracking-tight text-slate-950 sm:text-2xl">{partner.name}</h3>
              <Link href={partner.href} aria-label={`Visit ${partner.fullName}`} className="mt-auto inline-flex min-h-12 min-w-52 items-center justify-center rounded-full bg-gradient-to-r from-orange-600 to-orange-700 px-6 text-sm font-semibold text-white shadow-md shadow-orange-900/20 transition hover:from-orange-500 hover:to-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300">
                Visit Partner <ArrowUpRight size={18} aria-hidden="true" className="ml-2" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function SchoolGallery() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10" aria-labelledby="school-gallery-heading">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="school-gallery-heading" className="m-0 text-3xl font-bold tracking-tight text-brand-deep sm:text-4xl">School Gallery</h2>
          <p className="mb-0 mt-2 text-sm text-text-secondary">Capturing moments, celebrating achievements</p>
        </div>
        <Link href="/sis-memories" className="btn btn-primary min-h-10 rounded-full px-5">View All Gallery <ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {gallery.map((item) => (
          <Link href="/sis-memories" key={item.src} className="group relative aspect-[1.15/1] overflow-hidden rounded-xl bg-slate-100 shadow-sm">
            <Image src={item.src} alt={item.alt} fill sizes="(max-width: 639px) 50vw, (max-width: 1023px) 33vw, 20vw" className="object-cover transition duration-500 group-hover:scale-105" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 to-transparent px-3 pb-3 pt-10 text-xs font-semibold text-white sm:text-sm">{item.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function AcademicInformation() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(135deg,#e4f4ff_0%,#d4edff_55%,#cce8fb_100%)] px-5 py-12 sm:px-8 sm:py-16" aria-labelledby="academic-info-heading">
      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="text-center">
          <h2 id="academic-info-heading" className="m-0 text-3xl font-bold tracking-tight text-brand-deep sm:text-4xl">Explore Academic Information</h2>
          <p className="mb-0 mt-2 text-sm text-text-secondary sm:text-base">Discover what makes our academic programme exceptional</p>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {academicLinks.map(({ icon: Icon, title, action, href }) => (
            <Link key={title} href={href} className="group flex min-h-36 flex-col items-center justify-center rounded-2xl border border-white bg-white/95 p-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <Icon size={30} aria-hidden="true" className="text-brand-french transition group-hover:text-brand-action" />
              <strong className="mt-3 text-sm font-bold leading-5 text-brand-deep">{title}</strong>
              <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand-action">{action}<ArrowRight size={13} aria-hidden="true" /></span>
            </Link>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="absolute -bottom-16 -left-14 size-44 rounded-full border-[18px] border-brand-action/15" />
      <div aria-hidden="true" className="absolute -right-16 -top-16 size-56 rounded-full border-[22px] border-brand-action/10" />
    </section>
  );
}

export function HomePageContent() {
  return (
    <main id="main-content" className="overflow-hidden bg-white text-text-primary">
      <Hero />
      <AboutAndNotices />
      <SchoolPartners />
      <SchoolGallery />
      <AcademicInformation />
    </main>
  );
}
