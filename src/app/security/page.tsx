import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Security & Responsible Disclosure", "How to report a security issue affecting the Satyam International School website.", "/security");

export default function SecurityPage() {
  return (
    <LegalPage
      variant="security"
      title="Security & Responsible Disclosure"
      intro="We appreciate responsible reports that help protect students, families, staff and school systems."
      sections={[
        {
          title: "Report a vulnerability",
          paragraphs: [
            "Email sischoolzam@gmail.com with the subject “Website security report”. Include the affected page or service, a clear description, steps to reproduce and the potential impact. Do not include real student or family personal information in a report.",
            "Please give the school reasonable time to review and address a report before sharing it publicly. Do not access, modify, download or disclose another person's data; do not disrupt services, run destructive tests, or use social engineering. The school will acknowledge reports when possible and coordinate follow-up by email.",
          ],
        },
        {
          title: "Scope",
          paragraphs: [
            "This contact is for security issues in the Satyam International School website and services operated by the school. Issues in third-party platforms should also be reported to the relevant provider. This policy does not authorize testing beyond the systems you own or have explicit permission to assess.",
          ],
        },
        {
          title: "Security contact",
          paragraphs: [
            "Email: sischoolzam@gmail.com. School: Satyam International School, Zamania, Ghazipur, Uttar Pradesh.",
          ],
        },
      ]}
    />
  );
}
