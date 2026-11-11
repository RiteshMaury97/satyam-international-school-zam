import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoonPage } from "@/components/pages/coming-soon-page";
import { SchoolInfoContentPage } from "@/components/pages/school-info-content-page";
import { DocumentListPage } from "@/components/documents/document-list-page";
import { DOCUMENT_PAGE_CONFIG, getDocumentsForPage } from "@/lib/document-data";
import {
  getSchoolPage,
  isInfoPageSlug,
  type InfoPageSlug,
} from "@/lib/page-content";
import { PublicDisclosurePage } from "@/components/disclosure/public-disclosure-page";
import { getPublicDisclosure } from "@/lib/disclosure-data";
import { pageMetadata } from "@/lib/seo";
import { AdmissionProcedurePage } from "@/components/pages/admission-procedure-page";
import { AcademicSystemPage } from "@/components/pages/academic-system-page";
import { CoCurricularActivitiesPage } from "@/components/pages/co-curricular-activities-page";
import { ModeOfAdmissionPage } from "@/components/pages/mode-of-admission-page";
import { SchoolUniformPage } from "@/components/pages/school-uniform-page";

export const revalidate = 3600;

const pageTitles: Record<InfoPageSlug, string> = {
  "admission-procedure": "Admission Procedure",
  "academic-system": "Academic System",
  "co-curricular-activities": "Co – Curricular Activities",
  "mode-of-admission": "Mode of Admission",
  "school-uniform": "School Uniform",
};

export async function generateStaticParams() {
  return [
    ...Object.keys(pageTitles),
    "mandatory-public-disclosure",
    ...Object.keys(DOCUMENT_PAGE_CONFIG),
  ].map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const documentPage = DOCUMENT_PAGE_CONFIG[slug];
  if (slug === "mandatory-public-disclosure") {
    return pageMetadata(
      "Mandatory Public Disclosure",
      "Public disclosure information and supporting documents from Satyam International School.",
      "/mandatory-public-disclosure",
    );
  }
  if (documentPage) {
    return pageMetadata(
      documentPage.title,
      `${documentPage.title} documents from Satyam International School.`,
      `/school-info/${slug}`,
    );
  }
  if (!isInfoPageSlug(slug))
    return {
      title: "Page not found | Satyam International School",
      robots: { index: false, follow: false },
    };
  const page = await getSchoolPage(slug);
  const title = page?.title ?? pageTitles[slug];
  return pageMetadata(
    title,
    `${title} at Satyam International School, Lodipur, Zamania.`,
    `/school-info/${slug}`,
  );
}

export default async function SchoolInfoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const documentPage = DOCUMENT_PAGE_CONFIG[slug];
  if (slug === "mandatory-public-disclosure") {
    const disclosure = await getPublicDisclosure();
    return <PublicDisclosurePage data={disclosure} />;
  }
  if (documentPage) {
    const documents = await getDocumentsForPage(documentPage);
    return <DocumentListPage config={documentPage} documents={documents} />;
  }
  if (!isInfoPageSlug(slug)) notFound();
  if (slug === "admission-procedure") return <AdmissionProcedurePage />;
  if (slug === "academic-system") return <AcademicSystemPage />;
  if (slug === "co-curricular-activities")
    return <CoCurricularActivitiesPage />;
  if (slug === "mode-of-admission") return <ModeOfAdmissionPage />;
  if (slug === "school-uniform") return <SchoolUniformPage />;
  const page = await getSchoolPage(slug);
  const hasContent = Boolean(
    page &&
    (page.blocks.length > 0 ||
      (page.content && Object.keys(page.content).length > 0)),
  );
  if (!page || !hasContent) {
    return (
      <ComingSoonPage
        title={pageTitles[slug]}
        breadcrumb={["School Info", pageTitles[slug]]}
      />
    );
  }
  return (
    <SchoolInfoContentPage
      page={page}
      slug={slug}
      breadcrumb={["School Info", page.title]}
    />
  );
}
