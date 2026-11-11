import Link from "next/link";
import type { ReactNode } from "react";
import { CldImage } from "next-cloudinary";
import { SiteBreadcrumb } from "@/components/shared/layout/Breadcrumb";
import type {
  InfoPageSlug,
  PageBlock,
  SchoolPageDocument,
} from "@/lib/page-content";

type Item = {
  title?: string;
  description?: string;
  text?: string;
  imagePublicId?: string;
  imageAlt?: string;
  label?: string;
};
type SchoolInfoContentPageProps = {
  page: SchoolPageDocument;
  slug: InfoPageSlug;
  breadcrumb: string[];
};

function text(value: unknown, fallback = "{{School to confirm}}") {
  return typeof value === "string" && value.trim() ? value : fallback;
}

function ContentBlocks({ blocks }: { blocks: PageBlock[] }) {
  return (
    <div className="mt-7 max-w-3xl space-y-4">
      {blocks.map((block, index) => {
        if (block.type === "heading")
          return (
            <h2 key={index} className="text-2xl font-semibold leading-8 pt-4">
              {block.text}
            </h2>
          );
        if (block.type === "list")
          return (
            <ul
              key={index}
              className="text-base font-normal leading-6 list-disc space-y-2 pl-6 text-text-secondary"
            >
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          );
        return (
          <p
            key={index}
            className="text-base font-normal leading-6 whitespace-pre-line text-text-secondary"
          >
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

function PageShell({
  page,
  breadcrumb,
  children,
}: {
  page: SchoolPageDocument;
  breadcrumb: string[];
  children: ReactNode;
}) {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
    >
      <SiteBreadcrumb
        className="mb-6"
        items={breadcrumb.map((label, index) => ({
          label,
          ...(index === 0 ? { href: "/school-info" } : {}),
        }))}
      />
      <header className="max-w-3xl">
        <p className="text-sm font-medium leading-5 text-brand-deep">
          Satyam International School
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {page.title}
        </h1>
      </header>
      {children}
      <section className="mt-12 rounded-2xl bg-brand-deep p-6 text-white sm:p-8">
        <h2 className="text-2xl font-semibold leading-8">
          Have questions about admission?
        </h2>
        <p className="text-base font-normal leading-6 mt-3 max-w-2xl text-white/80">
          Contact the school to discuss your enquiry.
        </p>
        <Link href="/online-admission-form" className="btn btn-secondary mt-5">
          Enquire about admission
        </Link>
      </section>
    </main>
  );
}

function AdmissionProcedure({ page }: { page: SchoolPageDocument }) {
  const content = page.content ?? {};
  const steps = Array.isArray(content.steps) ? (content.steps as Item[]) : [];
  const documents = Array.isArray(content.documents)
    ? (content.documents as (string | Item)[])
    : [];
  return (
    <>
      <ContentBlocks blocks={page.blocks} />
      <section className="mt-10 max-w-3xl">
        <h2 className="text-3xl font-semibold leading-9">Admission steps</h2>
        <ol className="mt-5 space-y-4">
          {(steps.length
            ? steps
            : [
                {
                  title: "{{Admission step to be confirmed by the school}}",
                  description:
                    "{{Details and dates to be confirmed by the school}}",
                },
              ]
          ).map((step, index) => (
            <li
              key={index}
              className="flex gap-4 rounded-xl border border-border-default p-5"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-deep text-sm font-semibold text-white">
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl font-semibold leading-7">
                  {text(step.title)}
                </h3>
                <p className="text-base font-normal leading-6 mt-2 text-text-muted">
                  {text(step.description)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-10 max-w-3xl">
        <h2 className="text-3xl font-semibold leading-9">
          Documents you may need
        </h2>
        <ul className="mt-5 space-y-3">
          {(documents.length
            ? documents
            : [
                "{{Documents required for admission to be confirmed by the school}}",
              ]
          ).map((doc, index) => (
            <li
              key={index}
              className="flex items-start gap-3 rounded-lg bg-background-secondary p-4"
            >
              <span
                aria-hidden="true"
                className="mt-1 inline-block h-4 w-4 rounded border border-border-strong"
              />{" "}
              <span className="text-base font-normal leading-6 text-text-secondary">
                {typeof doc === "string" ? doc : text(doc.label ?? doc.title)}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-base font-normal leading-6 mt-6 max-w-3xl text-text-muted">
        Eligibility by class: {text(content.eligibilityByClass)}. Admission
        dates: {text(content.admissionDates)}.
      </p>
    </>
  );
}

function ModeOfAdmission({ page }: { page: SchoolPageDocument }) {
  const content = page.content ?? {};
  const eligibility = Array.isArray(content.eligibility)
    ? (content.eligibility as Item[])
    : [];
  const process = Array.isArray(content.process)
    ? (content.process as Item[])
    : [];
  const blocks = (items: Item[], fallback: string) =>
    items.length
      ? items
      : [
          {
            title: fallback,
            description: "{{Details to be confirmed by the school}}",
          },
        ];
  return (
    <>
      <ContentBlocks blocks={page.blocks} />
      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        {[
          {
            title: "Eligibility",
            items: blocks(
              eligibility,
              "{{Class wise eligibility to be confirmed}}",
            ),
          },
          {
            title: "Admission process",
            items: blocks(process, "{{Admission process to be confirmed}}"),
          },
        ].map((group) => (
          <section
            key={group.title}
            className="rounded-2xl border border-border-default p-6"
          >
            <h2 className="text-3xl font-semibold leading-9">{group.title}</h2>
            <div className="mt-5 space-y-4">
              {group.items.map((item, index) => (
                <article
                  key={index}
                  className="border-l-2 border-brand-deep pl-4"
                >
                  <h3 className="text-xl font-semibold leading-7">
                    {text(item.title)}
                  </h3>
                  <p className="text-base font-normal leading-6 mt-2 text-text-muted">
                    {text(item.description)}
                  </p>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

function ImageSlot({ publicId, alt }: { publicId: string; alt: string }) {
  return publicId ? (
    <CldImage
      src={publicId}
      width={900}
      height={650}
      crop="fill"
      alt={alt}
      className="aspect-[4/3] w-full rounded-xl object-cover"
    />
  ) : (
    <div
      role="img"
      aria-label={alt || "Image to be added"}
      className="flex aspect-[4/3] items-center justify-center rounded-xl border border-dashed border-border-strong bg-background-secondary p-4 text-center text-sm font-normal leading-5 text-text-muted"
    >
      Cloudinary image slot
      <br />
      {"{{Cloudinary image to be added}}"}
    </div>
  );
}

function SchoolUniform({ page }: { page: SchoolPageDocument }) {
  const content = page.content ?? {};
  const sections = [
    { key: "boys", title: "Boys" },
    { key: "girls", title: "Girls" },
  ];
  return (
    <>
      <ContentBlocks blocks={page.blocks} />
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {sections.map((section) => {
          const data =
            typeof content[section.key] === "object" &&
            content[section.key] !== null
              ? (content[section.key] as Record<string, unknown>)
              : {};
          const alt = text(data.imageAlt, `${section.title} school uniform`);
          return (
            <article
              key={section.key}
              className="overflow-hidden rounded-2xl border border-border-default p-4 sm:p-5"
            >
              <ImageSlot
                publicId={
                  typeof data.imagePublicId === "string"
                    ? data.imagePublicId
                    : ""
                }
                alt={alt}
              />
              <h2 className="text-3xl font-semibold leading-9 mt-5">
                {section.title}
              </h2>
              <p className="text-base font-normal leading-6 mt-2 whitespace-pre-line text-text-muted">
                {text(
                  data.description,
                  "{{Uniform details to be confirmed by the school}}",
                )}
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}

function Activities({ page }: { page: SchoolPageDocument }) {
  const raw = page.content?.activities;
  const activities = Array.isArray(raw) ? (raw as Item[]) : [];
  const items = activities.length
    ? activities
    : [
        {
          title: "{{Activity to be confirmed}}",
          description: "{{Activity details to be confirmed by the school}}",
          imageAlt: "Activity image",
        },
      ];
  return (
    <>
      <ContentBlocks blocks={page.blocks} />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((activity, index) => (
          <article
            key={index}
            className="overflow-hidden rounded-2xl border border-border-default p-4"
          >
            <ImageSlot
              publicId={activity.imagePublicId ?? ""}
              alt={text(activity.imageAlt, text(activity.title))}
            />
            <h2 className="text-2xl font-semibold leading-8 mt-4">
              {text(activity.title)}
            </h2>
            <p className="text-base font-normal leading-6 mt-2 text-text-muted">
              {text(activity.description)}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}

export function SchoolInfoContentPage({
  page,
  slug,
  breadcrumb,
}: SchoolInfoContentPageProps) {
  return (
    <PageShell page={page} breadcrumb={breadcrumb}>
      {slug === "admission-procedure" && <AdmissionProcedure page={page} />}
      {slug === "mode-of-admission" && <ModeOfAdmission page={page} />}
      {slug === "school-uniform" && <SchoolUniform page={page} />}
      {slug === "co-curricular-activities" && <Activities page={page} />}
      {slug === "academic-system" && <ContentBlocks blocks={page.blocks} />}
    </PageShell>
  );
}
