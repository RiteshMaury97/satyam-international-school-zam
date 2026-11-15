import type { Metadata } from "next";
import { LabsGallery } from "@/components/gallery/labs-gallery";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Our Labs",
  "See students learning and exploring through practical work in the Satyam International School labs.",
  "/our-labs",
);

export default function OurLabsPage() {
  return <LabsGallery />;
}
