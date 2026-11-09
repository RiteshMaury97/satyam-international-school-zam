import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PublicDisclosurePage } from "@/components/disclosure/public-disclosure-page";
import { getPublicDisclosure } from "@/lib/disclosure-data";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return pageMetadata(
    "Mandatory Public Disclosure",
    "Public disclosure information and supporting documents from Satyam International School.",
    "/mandatory-public-disclosure",
  );
}

export default async function MandatoryPublicDisclosureRoute() {
  const disclosure = await getPublicDisclosure();
  return <PublicDisclosurePage data={disclosure} />;
}
