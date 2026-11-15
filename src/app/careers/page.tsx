import { CareersListing } from "@/features/careers/components/CareersListing";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Careers",
  "Explore current teaching and staff vacancies at Satyam International School in Zamania, Ghazipur, Uttar Pradesh, and learn how to apply.",
  "/careers",
);
export default function CareersPage() {
  return <CareersListing />;
}
