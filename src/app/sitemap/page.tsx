import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Buildings, CalendarBlank, EnvelopeSimple, House, ShieldCheck, UsersThree } from "@phosphor-icons/react/dist/ssr";
import { getGalleryAlbums } from "@/lib/gallery-data";
import { SITE_MAP_SECTIONS } from "@/lib/site-map-sections";

export const metadata: Metadata = {
  title: "Sitemap | Satyam International School",
  description: "Browse the pages and resources on the Satyam International School website.",
  alternates: { canonical: "/sitemap" },
};

const sectionIcons = [House, BookOpen, UsersThree, Buildings, UsersThree, EnvelopeSimple, ShieldCheck];

export default async function SitemapPage() {
  let albumLinks: { label: string; href: string }[] = [];
  try {
    albumLinks = (await getGalleryAlbums()).map((album) => ({ label: album.title, href: `/sis-memories/${encodeURIComponent(album.id)}` }));
  } catch {
    albumLinks = [];
  }
  const sections = SITE_MAP_SECTIONS.map((section) => section.title === "Explore the School" && albumLinks.length
    ? { ...section, links: [...section.links, ...albumLinks] }
    : section);
  const totalLinks = new Set(sections.flatMap((section) => section.links.map((link) => link.href))).size;

  return (
    <main id="main-content" className="min-h-screen bg-[#fffaf7] text-[#142456]">
      <header className="relative isolate overflow-hidden bg-[#15214a] text-white">
        <div aria-hidden="true" className="absolute -right-20 -top-40 -z-10 size-[34rem] rounded-full border-[28px] border-orange-500/35" />
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
          <Link href="/" className="inline-flex items-center gap-3 rounded-xl text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-300">
            <Image src="/sis-logo.png" alt="" width={48} height={48} className="size-12 rounded-full bg-white p-1 object-contain" />
            <span><strong className="block text-sm font-bold sm:text-base">Satyam International School</strong><span className="text-xs text-white/70">Zamania, Ghazipur (U.P.) – 232329</span></span>
          </Link>
          <p className="mb-2 mt-10 text-xs font-bold uppercase tracking-[.18em] text-orange-300">Website guide</p>
          <h1 className="m-0 text-4xl font-bold tracking-tight sm:text-6xl">Explore our <span className="text-orange-400">site map</span></h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">Find school information, admissions, academic resources, leadership messages, and ways to get in touch.</p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-white/90">{totalLinks} public pages and resources</span>
            <a href="/sitemap.xml" className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600">XML sitemap <ArrowUpRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <div aria-hidden="true" className="h-2 bg-gradient-to-r from-orange-500 via-orange-300 to-orange-500" />
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14 lg:px-10">
        <div className="mb-8 flex items-center gap-3">
          <CalendarBlank size={24} weight="duotone" className="text-orange-600" aria-hidden="true" />
          <p className="m-0 text-sm leading-6 text-slate-600">Choose a section below to browse its pages.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sections.map((section, index) => {
            const Icon = sectionIcons[index] ?? BookOpen;
            return <section key={section.title} aria-labelledby={`sitemap-${index}`} className="group rounded-2xl border border-orange-100 bg-white p-5 shadow-[0_12px_32px_-28px_rgba(20,36,86,.55)] transition hover:-translate-y-0.5 hover:border-orange-200 hover:shadow-[0_18px_40px_-28px_rgba(20,36,86,.5)] sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-xl bg-orange-50 text-orange-600"><Icon size={23} weight="duotone" aria-hidden="true" /></span><h2 id={`sitemap-${index}`} className="m-0 text-xl font-bold tracking-tight">{section.title}</h2></div>
                <span className="rounded-full bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-500">{section.links.length}</span>
              </div>
              <p className="mb-0 mt-3 min-h-12 text-sm leading-6 text-slate-500">{section.description}</p>
              <ul className="mt-4 space-y-1 border-t border-slate-100 pt-3">
                {section.links.map((link) => <li key={link.href}><Link href={link.href} className="group/link flex min-h-10 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#27345d] transition hover:bg-orange-50 hover:text-orange-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-500"><span>{link.label}</span><ArrowUpRight size={15} aria-hidden="true" className="shrink-0 opacity-0 transition group-hover/link:opacity-100 group-focus-visible/link:opacity-100" /></Link></li>)}
              </ul>
            </section>;
          })}
        </div>
        <section className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#15214a] p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div><h2 className="m-0 text-xl font-bold">Need help finding something?</h2><p className="mb-0 mt-2 text-sm text-white/70">Our team can help with admissions, school information, and general questions.</p></div>
          <Link href="/contact/contact-us" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600">Contact the School <ArrowUpRight size={17} aria-hidden="true" /></Link>
        </section>
      </div>
    </main>
  );
}
