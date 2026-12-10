import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Privacy Policy",
  "What information Satyam International School collects through this website, why it is used, and how to exercise privacy rights.",
  "/privacy-policy",
);

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro="This policy describes information handled through the Satyam International School website and the purposes for which it is used. Last reviewed: 19 November 2026."
      sections={[
        {
          title: "Information you provide",
          paragraphs: [
            "Contact, enquiry and complaint forms may collect your name, email address, phone number, subject and message. Admission applications may collect student and parent or guardian details, date of birth, class applied for, previous school information, identity details and the documents you choose or are required to upload. Do not include information that is not requested.",
            "Parent and student reviews may collect the submitter's name and role, an optional class or stream, star rating, written review, optional email for follow-up, and an optional photo or video. Reviews and uploaded media are stored as private submissions and are not returned on public pages unless an administrator approves them. Approved reviews display the name, role, rating, review and any approved media; the follow-up email is not displayed.",
            "Appointment booking collects the requester's name, phone, email, relationship to the school, optional student name and class, appointment purpose, preferred time, meeting mode, and any message provided. The selected school contact and authorized office staff receive the information needed to arrange the meeting. A secure link in email lets the requester view, cancel, or reschedule the appointment; keep that link private. The system records appointment status, assignment, consent, and email delivery attempts.",
            "We use these details to respond to requests, assess admission applications, review complaints, provide school services and maintain the related school records.",
          ],
        },
        {
          title: "Notice at collection and children",
          paragraphs: [
            "Each form explains its purpose and links to this policy before submission. Submitting an enquiry or complaint requires an affirmative privacy acknowledgement; admission and recruitment applications have their own purpose-specific acknowledgement. These details are used only for the stated school, complaint, admission, recruitment, or privacy-request purpose and related administration. Contact fields are limited to what is needed to respond; optional fields are marked.",
            "Some forms concern students, who may be children. A parent or lawful guardian should submit forms for a child where appropriate. The school will use student information only to address the school-related matter described in the form and will apply the applicable parental-consent and child-protection requirements before processing covered child data. Do not submit Aadhaar, PAN, health, or other sensitive details unless the form specifically requests them and they are necessary.",
          ],
        },
        {
          title: "Where information is stored and who receives it",
          paragraphs: [
            "Form records, review submissions, privacy requests, and administrator audit records are stored in the school's Firebase/Firestore service. Uploaded review media is stored privately with the school's configured ImageKit service and can be accessed by authorized school administrators; it is displayed publicly only after the associated review is approved. New application and complaint documents are also stored with ImageKit. Older uploaded documents may remain with the previous storage provider while records are migrated. Form notifications may be sent by email to the configured school notification address and administrators authorized to review submissions. Google Firebase Authentication is used for administrator accounts. Hosting and security providers may process connection data to deliver and protect the website.",
            "For school administrator security, the site records the administrator account, action and time for sign-ins, profile changes, role changes, status updates, and content changes. It stores a broad browser/device label and sign-in and expiry time for active administrator sessions. Rate limiting stores a one-way hash of the network address and attempt timestamps; it does not store the raw address in those records.",
            "The website does not sell personal information. Access to submitted records is restricted through server-side administrator permissions and database rules.",
          ],
        },
        {
          title: "Website analytics and technical data",
          paragraphs: [
            "If you allow optional analytics, Google Firebase Analytics receives page views and page paths, Google Tag Manager loads the configured tag container, and the site's own analytics endpoint records page views and estimated visitor counts. Tags enabled in the container may process data according to their providers' terms and privacy policies. The endpoint uses a keyed daily hash derived from the network address to update aggregate counters; it does not retain the full IP address or a persistent visitor identifier in its analytics records. Analytics requires your choice in the consent banner and can be rejected without affecting site use. Google may process data under its own service terms and privacy policy.",
            "Essential browser storage remembers your analytics choice. Security checks, authentication and third-party services embedded in a form may use technically necessary storage when you use those features. The hosting provider may retain server logs under its own policies.",
          ],
        },
        {
          title: "Retention and your choices",
          paragraphs: [
            "Administrator session cookies expire after five days. Session records are removed on sign-out or when all sessions are revoked; expired records are hidden from the active-session list and cleaned up at the next sign-in. Booking records and their email delivery logs may be automatically removed after the retention period configured by the school; only completed or cancelled appointments are eligible for this cleanup. Other submitted school forms, reviews, uploaded media, privacy requests and administrator audit records do not currently have an automatic deletion schedule. The school should review and delete records when no longer needed or when a valid request requires it. Analytics stores daily aggregate records; short-lived request-throttling records contain hashed addresses and timestamps.",
            "To ask about, correct or request deletion of information you submitted, use the Privacy Data Request form or email sischoolzam@gmail.com with the form type and approximate submission date. We may need to verify your identity or authority before acting, and some school records may need to be retained for legitimate administrative or legal reasons.",
          ],
        },
        {
          title: "Your rights and grievances",
          paragraphs: [
            "You may request access to information about your personal data, correction or erasure, withdraw consent where processing is based on consent, and raise a grievance with the school. Use the Privacy Data Request form or contact sischoolzam@gmail.com. Include enough information for us to locate the record, but do not send identity documents unless we request proportionate verification. We will respond through the contact channel you provide. A parent or lawful guardian may contact us about a child's information.",
          ],
        },
        {
          title: "Contact",
          paragraphs: [
            "Satyam International School, Devi Dayal Marg, Lodipur, Zamania, Uttar Pradesh 232329. Email: sischoolzam@gmail.com. Phone: +91 91258 84343.",
          ],
        },
      ]}
    />
  );
}
