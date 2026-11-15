import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("Terms of Use", "Rules and conditions for using the Satyam International School website.", "/terms-of-use");

export default function TermsOfUsePage() {
  return (
    <LegalPage
      variant="terms"
      title="Terms of Use"
      intro="By using this website, you agree to use it lawfully and respectfully. Last reviewed: 9 November 2026."
      sections={[
        {
          title: "Using the website",
          paragraphs: [
            "Use the website for lawful school-related information and services. Do not attempt to disrupt the website, bypass access controls, introduce malicious code, probe systems without authorization, or submit information that is knowingly false or belongs to someone else without authority.",
            "Administrator areas are restricted to accounts authorized by the school. Keep login details and password setup links confidential and tell the school promptly if you suspect unauthorized access.",
          ],
        },
        {
          title: "Information and availability",
          paragraphs: [
            "The school takes reasonable care to keep website information useful and current, but dates, schedules, notices, fees and procedures may change. Confirm time-sensitive information with the school office. Website availability can be interrupted for maintenance, security or service-provider issues.",
          ],
        },
        {
          title: "Content and external services",
          paragraphs: [
            "School names, logos, photographs and materials are provided for school purposes and remain with their respective owners. Do not copy or republish them in a misleading or unauthorized way. Links and embedded services are provided for convenience and may be governed by their own terms and privacy policies.",
          ],
        },
        {
          title: "Forms and communications",
          paragraphs: [
            "Submit accurate information and only documents you are authorized to provide. Sending a form does not itself guarantee admission, resolve a complaint or create a contractual relationship. The school will use submitted information as described in the Privacy Policy.",
          ],
        },
        {
          title: "Changes and contact",
          paragraphs: [
            "The school may update these terms as the website changes. Continued use after an update means the revised terms apply. For help, email sischoolzam@gmail.com or call +91 91258 84343.",
          ],
        },
      ]}
    />
  );
}
