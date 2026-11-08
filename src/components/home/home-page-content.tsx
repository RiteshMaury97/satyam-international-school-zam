import Link from "next/link";
import { ArrowRight, BookOpenText, CalendarBlank, ChalkboardTeacher, Compass, FileText, Heart, MapPin, Sparkle, UsersThree } from "@phosphor-icons/react/dist/ssr";
import { GalleryImage } from "@/components/gallery/gallery-image";
import { SectionHeading } from "@/components/ui/section-heading";
import type { GalleryAlbum } from "@/lib/gallery-data";

type FAQ = { question: string; answer: string };

const values = [
  { icon: BookOpenText, title: "Learning with purpose", text: "A thoughtful approach that helps students build knowledge and a lasting curiosity." },
  { icon: Compass, title: "Discipline & values", text: "A supportive school culture grounded in responsibility, respect and good habits." },
  { icon: Sparkle, title: "Room to discover", text: "Opportunities to explore interests, express ideas and develop individual strengths." },
  { icon: UsersThree, title: "Growing together", text: "A school community where students, families and educators stay connected." }
];

const quickLinks = [
  { icon: FileText, label: "School information", detail: "Timetables, syllabus & resources", href: "/school-info/admission-procedure" },
  { icon: ChalkboardTeacher, label: "Teaching staff", detail: "Meet our school team", href: "/school-info/staff-detail" },
  { icon: BookOpenText, label: "Public disclosure", detail: "School documents & disclosures", href: "/mandatory-public-disclosure" },
  { icon: Heart, label: "General instructions", detail: "Helpful guidance for families", href: "/about/general-instruction" }
];

const eyebrow = "mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-brand-french";
const textLink = "inline-flex items-center gap-2 text-sm font-semibold text-brand-action transition-colors hover:text-brand-french";
const secondaryButton = "btn btn-secondary";
const primaryButton = "btn btn-primary";

function Hero({ albums }: { albums: GalleryAlbum[] }) {
  const cover = albums.find((album) => album.cover)?.cover ?? null;
  return (
    <section className="bg-brand-deep px-5 pt-12 text-white sm:px-10 sm:pt-16 lg:px-[max(1.25rem,calc((100vw-1240px)/2))]">
      <div className="mx-auto grid max-w-[1240px] items-center gap-8 lg:min-h-[495px] lg:grid-cols-[1.04fr_.96fr] lg:gap-20">
        <div className="pb-8 lg:py-4 lg:pb-[4.5rem]">
          <p className={`${eyebrow} text-brand-frosted-2`}><MapPin size={15} weight="fill" /> Lodipur · Zamania · Ghazipur</p>
          <h1 className="max-w-[660px] text-[clamp(3.15rem,6vw,5.5rem)] font-semibold leading-[.99] tracking-[-.065em]">Where bright minds grow <em className="not-italic text-brand-accent">with confidence.</em></h1>
          <p className="mt-6 max-w-[540px] text-base leading-8 text-white/80">At Satyam International School, education is more than lessons. It is about building confidence, developing discipline, discovering potential and preparing students for a brighter future.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link className={`${secondaryButton} min-h-12`} href="/about/about-school">Explore our school <ArrowRight size={18} /></Link>
            <Link className="btn btn-outline min-h-12 border-brand-frosted text-brand-frosted hover:border-brand-accent hover:bg-brand-accent hover:text-brand-deep" href="/online-admission-form">Online admission</Link>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-white/70"><span className="mr-1 size-2 rounded-full bg-status-success ring-4 ring-status-success/15" /> Office hours <strong className="font-semibold text-white">Monday–Saturday, 9:00 AM–4:00 PM</strong></div>
        </div>
        <div className="relative mt-1 min-h-[280px] overflow-visible bg-surface-accent sm:min-h-[360px] lg:min-h-[430px]">
          {cover ? <GalleryImage photo={cover} sizes="(max-width: 800px) 100vw, 52vw" priority className="size-full min-h-[280px] object-cover sm:min-h-[360px] lg:min-h-[430px]" /> : (
            <div className="absolute inset-0 grid place-items-center overflow-hidden bg-[linear-gradient(140deg,#CAF0F8_0%,#ADE8F4_54%,#90E0EF_100%)] text-brand-deep">
              <div className="absolute right-[10%] top-[9%] size-[220px] rounded-full bg-brand-accent/75" />
              <div className="absolute bottom-[19%] left-[19%] grid h-[42%] w-3/5 place-items-center rounded-t-[48%] rounded-b bg-brand-french text-background-primary shadow-[22px_20px_0_rgba(3,4,94,.12)]"><BookOpenText size={72} weight="light" /></div>
              <span className="absolute left-[8%] top-[9%] font-serif text-3xl italic sm:text-4xl">A place to learn & grow</span>
              <span className="absolute inset-x-0 bottom-0 h-[14%] bg-brand-french" />
            </div>
          )}
          <div className="absolute -bottom-3 left-[-1rem] flex items-center gap-3 bg-white px-4 py-3 text-text-primary shadow-xl sm:bottom-8 sm:left-[-2rem]">
            <span className="grid size-10 place-items-center rounded-full bg-brand-deep font-serif text-xs font-bold text-brand-accent">SIS</span>
            <span><strong className="block text-xs">Learn. Grow. Belong.</strong><small className="mt-1 block text-[.67rem] text-text-secondary">Satyam International School</small></span>
          </div>
        </div>
      </div>
      <div className="mx-auto flex min-h-16 max-w-[1240px] items-center justify-end gap-4 text-[.65rem] uppercase tracking-[.08em] text-white/65 sm:gap-14 sm:text-xs"><span>Thoughtful learning</span><span>Strong values</span><span>Confident futures</span></div>
    </section>
  );
}

function Notices() {
  return <section className="mx-auto w-[calc(100%-2.2rem)] max-w-[1180px] py-12 sm:w-[calc(100%-3rem)] sm:py-[4.6rem]" aria-labelledby="home-notices-title">
    <SectionHeading eyebrow="Stay in the know" title="Latest notices & announcements" description="School updates, important dates and information for our families." action={<Link className={textLink} href="/notices">View all notices <ArrowRight size={17} /></Link>} />
    <div className="flex items-start gap-4 rounded-xl border border-border-default bg-surface-primary p-4 shadow-sm sm:items-center sm:p-5"><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-status-info-bg text-brand-french"><CalendarBlank size={23} /></span><div><strong className="text-[.95rem] text-brand-deep">Nothing new to share just yet</strong><p className="mt-1 text-xs leading-5 text-text-secondary">Check back here for the latest school announcements and circulars.</p></div><Link className="ml-auto text-brand-action" href="/notices" aria-label="Open school notice board"><ArrowRight size={20} /></Link></div>
  </section>;
}

function Introduction({ albums }: { albums: GalleryAlbum[] }) {
  const photo = albums.flatMap((album) => album.photos).find(Boolean) ?? albums.find((album) => album.cover)?.cover ?? null;
  return <section className="mx-auto grid w-[calc(100%-2.2rem)] max-w-[1180px] items-center gap-8 pb-14 pt-5 sm:w-[calc(100%-3rem)] sm:gap-12 sm:pb-24 lg:grid-cols-2 lg:gap-24" aria-labelledby="home-intro-title">
    <div className="relative min-h-[300px] bg-surface-accent sm:min-h-[410px]">
      {photo ? <GalleryImage photo={photo} sizes="(max-width: 800px) 100vw, 44vw" className="size-full min-h-[300px] object-cover sm:min-h-[410px]" /> : <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 bg-[linear-gradient(145deg,#EFFBFD,#CAF0F8_65%,#ADE8F4)] text-center text-brand-deep sm:min-h-[410px]"><span className="grid size-[86px] place-items-center rounded-full border border-brand-deep font-serif text-2xl">SIS</span><p className="m-0 font-serif text-3xl leading-[1.15]">Learning, character<br />and possibility.</p><span className="mt-2 text-[.63rem] tracking-[.2em]">LODIPUR · ZAMANIA</span></div>}
      <div className="absolute -bottom-1 right-[-.5rem] bg-white px-4 py-3 font-serif text-xs text-brand-deep sm:bottom-5 sm:right-[-1rem] sm:text-sm">A community for learning and growth</div>
    </div>
    <div>
      <p className={eyebrow}>Welcome to SIS</p>
      <h2 id="home-intro-title" className="m-0 text-[clamp(2.2rem,4vw,3.25rem)] font-semibold leading-[1.08] tracking-[-.05em] text-brand-deep">A school community built around every learner.</h2>
      <p className="mt-5 text-[.95rem] leading-8 text-text-secondary">Satyam International School welcomes students and families in Lodipur, Zamania. We believe a strong education helps children grow in knowledge, confidence and character.</p>
      <p className="mt-4 text-[.95rem] leading-8 text-text-secondary">Our school brings learning and values together in a caring environment, with families as important partners in each student’s journey.</p>
      <Link className={`${textLink} mt-6`} href="/about/about-school">Get to know our school <ArrowRight size={17} /></Link>
    </div>
  </section>;
}

function Values() {
  return <section className="bg-background-secondary"><div className="mx-auto w-[calc(100%-2.2rem)] max-w-[1180px] py-14 sm:w-[calc(100%-3rem)] sm:py-20">
    <SectionHeading eyebrow="What guides us" title="Learning that shapes more than grades" description="The qualities we nurture help students carry their learning into every part of life." centered />
    <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">{values.map(({ icon: Icon, title, text }, index) => <article className="relative min-h-[220px] rounded-xl border border-border-default bg-surface-primary p-4 shadow-sm transition hover:-translate-y-1 hover:border-border-strong hover:bg-surface-hover hover:shadow-md sm:min-h-[236px] sm:p-6" key={title}><span className="absolute right-5 top-5 text-[.7rem] tracking-widest text-text-muted">0{index + 1}</span><span className="grid size-11 place-items-center rounded-lg bg-status-info-bg text-brand-french"><Icon size={25} weight="regular" /></span><h3 className="mb-2 mt-4 text-sm font-bold text-brand-deep sm:mt-5 sm:text-base">{title}</h3><p className="m-0 text-xs leading-6 text-text-secondary sm:text-[.83rem]">{text}</p></article>)}</div>
  </div></section>;
}

function Memories({ albums }: { albums: GalleryAlbum[] }) {
  const selections = albums.filter((album) => album.cover).slice(0, 3);
  return <section className="mx-auto w-[calc(100%-2.2rem)] max-w-[1180px] py-14 sm:w-[calc(100%-3rem)] sm:py-[5.5rem]">
    <SectionHeading eyebrow="Life at SIS" title="Moments that make memories" description="A glimpse into the experiences and occasions shared by our school community." action={<Link className={textLink} href="/sis-memories">View all memories <ArrowRight size={17} /></Link>} />
    {selections.length ? <div className="grid gap-4 md:grid-cols-3">{selections.map((album) => <Link className="overflow-hidden rounded-xl border border-border-default bg-surface-primary text-brand-deep shadow-sm transition hover:-translate-y-1 hover:border-border-strong hover:bg-surface-hover hover:shadow-md" href={`/sis-memories/${album.id}`} key={album.id}><GalleryImage photo={album.cover!} sizes="(max-width: 700px) 100vw, 33vw" className="h-[230px] w-full object-cover" /><span className="block p-4"><strong className="block text-[.95rem]">{album.title}</strong><small className="mt-2 flex items-center gap-2 text-xs text-text-secondary">Explore album <ArrowRight size={15} /></small></span></Link>)}</div> : <div className="flex items-center gap-3 rounded-xl border border-border-default bg-surface-primary p-5 text-sm text-text-secondary"><Sparkle size={22} className="text-brand-french" /><span>School memories will appear here as albums are shared.</span></div>}
  </section>;
}

function SchoolLinks() {
  return <section className="mx-auto w-[calc(100%-2.2rem)] max-w-[1180px] py-14 sm:w-[calc(100%-3rem)] sm:py-[5.5rem]"><SectionHeading eyebrow="Helpful resources" title="Find what you need" description="Quick access to useful information for parents and students." /><div className="grid gap-3 sm:grid-cols-2">{quickLinks.map(({ icon: Icon, label, detail, href }) => <Link className="flex min-h-[84px] items-center gap-4 rounded-xl border border-border-default bg-surface-primary p-4 text-brand-deep shadow-sm transition hover:-translate-y-0.5 hover:border-border-strong hover:bg-surface-hover hover:shadow-md" href={href} key={label}><span className="grid size-11 shrink-0 place-items-center rounded-lg bg-status-info-bg text-brand-french"><Icon size={22} /></span><span><strong className="block text-sm">{label}</strong><small className="mt-1 block text-xs text-text-secondary">{detail}</small></span><ArrowRight className="ml-auto shrink-0 text-brand-action" size={18} /></Link>)}</div></section>;
}

function AdmissionCallout() {
  return <section className="mx-auto mb-12 flex w-[calc(100%-2.2rem)] max-w-[1180px] flex-col justify-between gap-6 rounded-2xl bg-brand-deep p-7 text-white shadow-md sm:mb-20 sm:w-[calc(100%-3rem)] sm:flex-row sm:items-center sm:p-14"><div><p className={`${eyebrow} text-brand-frosted`}>Take the next step</p><h2 className="m-0 text-[clamp(1.8rem,3vw,2.7rem)] font-semibold tracking-[-.04em]">Give your child a confident start.</h2><p className="mt-3 text-sm text-brand-cyan">Discover an environment where learning, values and opportunities come together.</p></div><Link className={`${primaryButton} shrink-0`} href="/online-admission-form">Enquire about admission <ArrowRight size={18} /></Link></section>;
}

function FAQs({ faqs }: { faqs: FAQ[] }) {
  return <section className="mx-auto w-[calc(100%-2.2rem)] max-w-[1180px] pb-14 pt-1 sm:w-[calc(100%-3rem)] sm:pb-20"><SectionHeading eyebrow="Helpful information" title="Frequently asked questions" /><div className="border-t border-border-default">{faqs.map((faq) => <details className="group border-b border-border-default" key={faq.question}><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[.95rem] font-bold text-brand-deep">{faq.question}<span className="text-xl font-normal text-brand-french transition group-open:rotate-45">+</span></summary><p className="mb-5 mt-0 max-w-[750px] text-sm leading-7 text-text-secondary">{faq.answer}</p></details>)}</div></section>;
}

export function HomePageContent({ albums, faqs }: { albums: GalleryAlbum[]; faqs: FAQ[] }) {
  return <><Hero albums={albums} /><Notices /><Introduction albums={albums} /><Values /><Memories albums={albums} /><SchoolLinks /><AdmissionCallout /><FAQs faqs={faqs} /></>;
}
