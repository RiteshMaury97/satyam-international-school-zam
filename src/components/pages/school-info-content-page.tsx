import Link from "next/link";
import type { ReactNode } from "react";
import { CldImage } from "next-cloudinary";
import type { InfoPageSlug, PageBlock, SchoolPageDocument } from "@/lib/page-content";

type Item = { title?: string; description?: string; text?: string; imagePublicId?: string; imageAlt?: string; label?: string };
type SchoolInfoContentPageProps = { page: SchoolPageDocument; slug: InfoPageSlug; breadcrumb: string[] };

function text(value: unknown, fallback = "{{School to confirm}}") {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function ContentBlocks({ blocks }: { blocks: PageBlock[] }) {
  return <div className="mt-7 max-w-3xl space-y-4">{blocks.map((block, index) => {
    if (block.type === "heading") return <h2 key={index} className="text-2xl font-semibold leading-8 pt-4">{block.text}</h2>;
    if (block.type === "list") return <ul key={index} className="text-base font-normal leading-6 list-disc space-y-2 pl-6 text-[#475467]">{block.items.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ul>;
    return <p key={index} className="text-base font-normal leading-6 whitespace-pre-line text-[#475467]">{block.text}</p>;
  })}</div>;
}

function PageShell({ page, breadcrumb, children }: { page: SchoolPageDocument; breadcrumb: string[]; children: ReactNode }) {
  return <main id="main-content" className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
    <nav aria-label="Breadcrumb" className="text-sm font-normal leading-5 mb-6 text-[#667085]"><Link href="/" className="hover:text-[#172B4D]">Home</Link>{breadcrumb.map((item) => <span key={item}><span className="mx-2">/</span>{item}</span>)}</nav>
    <header className="max-w-3xl"><p className="text-sm font-medium leading-5 text-[#172B4D]">Satyam International School</p><h1 className="text-5xl font-semibold leading-none tracking-tight mt-3">{page.title}</h1></header>
    {children}
    <section className="mt-12 rounded-2xl bg-[#172B4D] p-6 text-white sm:p-8"><h2 className="text-2xl font-semibold leading-8">Have questions about admission?</h2><p className="text-base font-normal leading-6 mt-3 max-w-2xl text-white/80">Contact the school to discuss your enquiry.</p><Link href="/online-admission-form" className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] mt-5 bg-white text-[#172B4D]">Enquire about admission</Link></section>
  </main>;
}

function AdmissionProcedure({ page }: { page: SchoolPageDocument }) {
  const content = page.content ?? {};
  const steps = Array.isArray(content.steps) ? content.steps as Item[] : [];
  const documents = Array.isArray(content.documents) ? content.documents as (string | Item)[] : [];
  return <><ContentBlocks blocks={page.blocks} />
    <section className="mt-10 max-w-3xl"><h2 className="text-3xl font-semibold leading-9">Admission steps</h2><ol className="mt-5 space-y-4">{(steps.length ? steps : [{ title: "{{Admission step to be confirmed by the school}}", description: "{{Details and dates to be confirmed by the school}}" }]).map((step, index) => <li key={index} className="flex gap-4 rounded-xl border border-[#E4E7EC] p-5"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#172B4D] text-sm font-semibold text-white">{index + 1}</span><div><h3 className="text-xl font-semibold leading-7">{text(step.title)}</h3><p className="text-base font-normal leading-6 mt-2 text-[#667085]">{text(step.description)}</p></div></li>)}</ol></section>
    <section className="mt-10 max-w-3xl"><h2 className="text-3xl font-semibold leading-9">Documents you may need</h2><ul className="mt-5 space-y-3">{(documents.length ? documents : ["{{Documents required for admission to be confirmed by the school}}"]).map((doc, index) => <li key={index} className="flex items-start gap-3 rounded-lg bg-[#F7F8FA] p-4"><span aria-hidden="true" className="mt-1 inline-block h-4 w-4 rounded border border-[#98A2B3]" /> <span className="text-base font-normal leading-6 text-[#475467]">{typeof doc === "string" ? doc : text(doc.label ?? doc.title)}</span></li>)}</ul></section>
    <p className="text-base font-normal leading-6 mt-6 max-w-3xl text-[#667085]">Eligibility by class: {text(content.eligibilityByClass)}. Admission dates: {text(content.admissionDates)}.</p>
  </>;
}

function ModeOfAdmission({ page }: { page: SchoolPageDocument }) {
  const content = page.content ?? {};
  const eligibility = Array.isArray(content.eligibility) ? content.eligibility as Item[] : [];
  const process = Array.isArray(content.process) ? content.process as Item[] : [];
  const blocks = (items: Item[], fallback: string) => (items.length ? items : [{ title: fallback, description: "{{Details to be confirmed by the school}}" }]);
  return <><ContentBlocks blocks={page.blocks} /><div className="mt-10 grid gap-6 lg:grid-cols-2">
    {[{ title: "Eligibility", items: blocks(eligibility, "{{Class wise eligibility to be confirmed}}") }, { title: "Admission process", items: blocks(process, "{{Admission process to be confirmed}}") }].map((group) => <section key={group.title} className="rounded-2xl border border-[#E4E7EC] p-6"><h2 className="text-3xl font-semibold leading-9">{group.title}</h2><div className="mt-5 space-y-4">{group.items.map((item, index) => <article key={index} className="border-l-2 border-[#172B4D] pl-4"><h3 className="text-xl font-semibold leading-7">{text(item.title)}</h3><p className="text-base font-normal leading-6 mt-2 text-[#667085]">{text(item.description)}</p></article>)}</div></section>)}
  </div></>;
}

function ImageSlot({ publicId, alt }: { publicId: string; alt: string }) {
  return publicId ? <CldImage src={publicId} width={900} height={650} crop="fill" alt={alt} className="aspect-[4/3] w-full rounded-xl object-cover" /> : <div role="img" aria-label={alt || "Image to be added"} className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-[#98A2B3] bg-[#F7F8FA] p-4 text-center text-sm font-normal leading-5 text-[#667085]">Cloudinary image slot<br />{"{{Cloudinary image to be added}}"}</div>;
}

function SchoolUniform({ page }: { page: SchoolPageDocument }) {
  const content = page.content ?? {};
  const sections = [
    { key: "boys", title: "Boys" },
    { key: "girls", title: "Girls" }
  ];
  return <><ContentBlocks blocks={page.blocks} /><div className="mt-10 grid gap-6 md:grid-cols-2">{sections.map((section) => {
    const data = typeof content[section.key] === "object" && content[section.key] !== null ? content[section.key] as Record<string, unknown> : {};
    const alt = text(data.imageAlt, `${section.title} school uniform`);
    return <article key={section.key} className="overflow-hidden rounded-2xl border border-[#E4E7EC] p-4 sm:p-5"><ImageSlot publicId={typeof data.imagePublicId === "string" ? data.imagePublicId : ""} alt={alt} /><h2 className="text-3xl font-semibold leading-9 mt-5">{section.title}</h2><p className="text-base font-normal leading-6 mt-2 whitespace-pre-line text-[#667085]">{text(data.description, "{{Uniform details to be confirmed by the school}}")}</p></article>;
  })}</div></>;
}

function Activities({ page }: { page: SchoolPageDocument }) {
  const raw = page.content?.activities;
  const activities = Array.isArray(raw) ? raw as Item[] : [];
  const items = activities.length ? activities : [{ title: "{{Activity to be confirmed}}", description: "{{Activity details to be confirmed by the school}}", imageAlt: "Activity image" }];
  return <><ContentBlocks blocks={page.blocks} /><div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{items.map((activity, index) => <article key={index} className="overflow-hidden rounded-2xl border border-[#E4E7EC] p-4"><ImageSlot publicId={activity.imagePublicId ?? ""} alt={text(activity.imageAlt, text(activity.title))} /><h2 className="text-2xl font-semibold leading-8 mt-4">{text(activity.title)}</h2><p className="text-base font-normal leading-6 mt-2 text-[#667085]">{text(activity.description)}</p></article>)}</div></>;
}

export function SchoolInfoContentPage({ page, slug, breadcrumb }: SchoolInfoContentPageProps) {
  return <PageShell page={page} breadcrumb={breadcrumb}>
    {slug === "admission-procedure" && <AdmissionProcedure page={page} />}
    {slug === "mode-of-admission" && <ModeOfAdmission page={page} />}
    {slug === "school-uniform" && <SchoolUniform page={page} />}
    {slug === "co-curricular-activities" && <Activities page={page} />}
    {slug === "academic-system" && <ContentBlocks blocks={page.blocks} />}
  </PageShell>;
}
