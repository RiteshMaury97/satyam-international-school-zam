import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

const aboutLinks = [
  ["About School", "/about/about-school"], ["Director’s desk", "/about/directors-desk"],
  ["General Instruction", "/about/general-instruction"], ["Principal Desk", "/about/principal-desk"], ["Special Features", "/about/special-features"]
] as const;

const schoolInfoGroups = [
  { title: "Academics & Admission", links: [["Admission Procedure", "/school-info/admission-procedure"], ["Academic System", "/school-info/academic-system"], ["Co-Curricular Activities", "/school-info/co-curricular-activities"], ["Mode of Admission", "/school-info/mode-of-admission"], ["School Uniform", "/school-info/school-uniform"]] },
  { title: "Assessment & Timetable", links: [["Class Time Table", "/school-info/class-time-table"], ["Model Paper", "/school-info/model-paper"], ["Annual Exam Time Table", "/school-info/annual-exam-time-table"], ["Half Yearly Time Table", "/school-info/half-yearly-time-table"]] },
  { title: "Administration", links: [["Staff Detail", "/school-info/staff-detail"]] },
  { title: "SiS Syllabus", links: [["SiS Syllabus 2025-26", "/school-info/sis-syllabus-2025-26"], ["SiS Syllabus 2024-25", "/school-info/sis-syllabus-2024-25"], ["SiS Syllabus 2023-24", "/school-info/sis-syllabus-2023-24"], ["SiS Syllabus 2022-23", "/school-info/sis-syllabus-2022-23"]] },
  { title: "CBSE Curriculum", links: [["CBSE Class 9 Curriculum", "/school-info/cbse-class-9-curriculum"], ["CBSE Class 10 Curriculum", "/school-info/cbse-class-10-curriculum"]] }
] as const;

const contactLinks = [["Contact Us", "/contact/contact-us"], ["Enquiry", "/contact/enquiry"], ["Parent Complaint Box", "/contact/parent-complaint-box"], ["Student’s Complaint Box", "/contact/students-complaint-box"]] as const;

const menuLink = "block rounded px-3 py-2 text-[.8rem] text-inherit hover:bg-[#E9EDF3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1F4A6E]";
const mobileLink = "block rounded px-3 py-2.5 text-sm font-semibold text-inherit hover:bg-[#E9EDF3]";

function Menu({ title, links, mobile = false }: { title: string; links: readonly (readonly [string, string])[]; mobile?: boolean }) {
  return <details className={mobile ? "group py-1" : "group relative"}>
    <summary className={`list-none cursor-pointer whitespace-nowrap font-semibold [&::-webkit-details-marker]:hidden after:ml-1 after:content-['⌄'] after:text-[#65717A] ${mobile ? "px-3 py-2 text-sm" : "text-[.78rem]"}`}>{title}</summary>
    <div className={mobile ? "hidden gap-1 pl-3 pt-1 group-open:grid" : "absolute left-0 top-[calc(100%+.8rem)] z-50 hidden min-w-[230px] gap-1 rounded-xl border border-black/10 bg-white p-3 text-[#1C262F] shadow-2xl group-open:grid"}>
      {links.map(([label, href]) => <Link className={mobile ? mobileLink : menuLink} key={href} href={href}>{label}</Link>)}
    </div>
  </details>;
}

export function SiteHeader() {
  return <header className="sticky top-0 z-40 border-b border-[#13253C]/10 bg-[#FAF6ED]/95 text-[#1C262F] backdrop-blur-md">
    <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-3 py-3 sm:px-5">
      <Link href="/" className="flex min-w-max items-center gap-3 text-inherit no-underline" aria-label="Satyam International School home">
        <Image src="/sis-logo.png" alt="" width={48} height={48} className="size-11 rounded-full object-contain" priority />
        <span><strong className="block text-[.95rem] leading-tight">Satyam International School</strong><small className="block text-xs text-[#65717A]">Lodipur, Zamania</small></span>
      </Link>
      <nav className="hidden flex-1 flex-wrap items-center justify-end gap-3 min-[1181px]:flex" aria-label="Main navigation">
        <Link className="whitespace-nowrap text-[.78rem] font-semibold text-inherit hover:text-[#1F4A6E]" href="/">Home</Link>
        <Menu title="About Us" links={aboutLinks} />
        <Link className="whitespace-nowrap text-[.78rem] font-semibold text-inherit hover:text-[#1F4A6E]" href="/online-admission-form">Online Admission Form</Link>
        <Link className="whitespace-nowrap text-[.78rem] font-semibold text-inherit hover:text-[#1F4A6E]" href="/sis-memories">SIS Memories</Link>
        <details className="group relative">
          <summary className="list-none cursor-pointer whitespace-nowrap text-[.78rem] font-semibold [&::-webkit-details-marker]:hidden after:ml-1 after:content-['⌄'] after:text-[#65717A]">School Info</summary>
          <div className="absolute left-1/2 top-[calc(100%+.8rem)] z-50 hidden w-[min(760px,calc(100vw-2rem))] -translate-x-1/2 grid-cols-3 gap-4 rounded-xl border border-black/10 bg-white p-4 text-[#1C262F] shadow-2xl group-open:grid">
            {schoolInfoGroups.map((group) => <section className="flex flex-col gap-1" key={group.title}><h2 className="px-3 py-2 text-xs font-bold text-[#65717A]">{group.title}</h2>{group.links.map(([label, href]) => <Link className={menuLink} key={href} href={href}>{label}</Link>)}</section>)}
          </div>
        </details>
        <Link className="whitespace-nowrap text-[.78rem] font-semibold text-inherit hover:text-[#1F4A6E]" href="/mandatory-public-disclosure">Mandatory Public Disclosure</Link>
        <Link className="whitespace-nowrap text-[.78rem] font-semibold text-[#1F4A6E]" href="/notices">Notice Board</Link>
        <Menu title="Contact & Feedback" links={contactLinks} />
      </nav>
      <div className="flex items-center gap-2">
        <Link className="hidden min-h-10 items-center bg-[#E8AB4A] px-3 text-xs font-bold text-[#13253C] min-[1181px]:flex" href="/online-admission-form">Online Admission</Link>
        <ThemeToggle />
        <details className="group relative min-[1181px]:hidden">
          <summary className="grid size-10 cursor-pointer list-none place-items-center rounded-lg border border-[#13253C]/20 text-lg [&::-webkit-details-marker]:hidden" aria-label="Open navigation menu"><span aria-hidden="true">☰</span></summary>
          <nav aria-label="Mobile navigation" className="absolute right-0 top-[calc(100%+.75rem)] max-h-[calc(100dvh-6rem)] w-[min(92vw,420px)] overflow-auto rounded-2xl border border-black/10 bg-white p-4 text-[#1C262F] shadow-2xl">
            <Link className={mobileLink} href="/">Home</Link><Menu mobile title="About Us" links={aboutLinks} />
            <Link className={mobileLink} href="/online-admission-form">Online Admission Form</Link><Link className={mobileLink} href="/sis-memories">SIS Memories</Link>
            {schoolInfoGroups.map((group) => <section className="py-2" key={group.title}><h2 className="px-3 py-2 text-xs font-bold text-[#65717A]">{group.title}</h2>{group.links.map(([label, href]) => <Link className={mobileLink} key={href} href={href}>{label}</Link>)}</section>)}
            <Link className={mobileLink} href="/mandatory-public-disclosure">Mandatory Public Disclosure</Link><Link className={mobileLink} href="/notices">Notice Board</Link><Menu mobile title="Contact & Feedback" links={contactLinks} />
            <Link className="mt-2 block rounded bg-[#E8AB4A] px-3 py-3 text-sm font-bold text-[#13253C]" href="/online-admission-form">Online Admission</Link>
          </nav>
        </details>
      </div>
    </div>
  </header>;
}
