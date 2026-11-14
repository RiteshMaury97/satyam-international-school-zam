import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  Buildings,
  CheckCircle,
  GraduationCap,
  Medal,
  Plant,
  ShieldCheck,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";

const procedureSteps = [
  {
    text: "Apply for admission using the prescribed form available from the school office or through the online admission form.",
    Icon: BookOpen,
  },
  {
    text: "Admissions normally take place at the beginning of the academic year in June, after an entrance test. Late admission may be considered only if a seat is available and the required assessment is completed.",
    Icon: UsersThree,
  },
  {
    text: "The application is reviewed by the Principal. Where required, an entrance test and an interview with the child and parent or guardian will be arranged.",
    Icon: GraduationCap,
  },
  {
    text: "For a child joining the school for the first time, provide satisfactory proof of date of birth, such as a Municipal, Village or Hospital record or Baptismal Certificate.",
    Icon: CheckCircle,
  },
  {
    text: "The minimum age for admission to Nursery is three years. The corresponding age requirement applies for admission to higher classes.",
    Icon: Plant,
  },
  {
    text: "Submit the required documents at admission or transfer: Transfer Certificate from the last school, the latest progress report or mark sheet, and a Character and Conduct Certificate for students above Standard VI.",
    Icon: BookOpen,
  },
  {
    text: "Admission is confirmed only after the required documents have been submitted. Students may not attend classes while admission documents are pending.",
    Icon: ShieldCheck,
  },
  {
    text: "A student admitted on a Transfer Certificate cannot be placed in a class higher than the certificate supports. The date of birth recorded on the certificate cannot be changed.",
    Icon: Buildings,
  },
  {
    text: "A Transfer Certificate for a student joining from a school outside Uttar Pradesh must be countersigned by the education authority in the state where the previous school is located.",
    Icon: Medal,
  },
  {
    text: "Students may be admitted from schools recognized by the relevant education authorities.",
    Icon: GraduationCap,
  },
  {
    text: "After the entrance test or interview and publication of the successful candidates, admission enquiries are handled by the school office according to the announced process.",
    Icon: UsersThree,
  },
  {
    text: "The final admission decision rests with the School Authorities. Recommendations and donations are not considered for admission.",
    Icon: ShieldCheck,
  },
  {
    text: "A pupil seeking readmission is required to pay the applicable admission fee. Promotion depends on completion of the academic year and the school's academic requirements.",
    Icon: CheckCircle,
  },
  {
    text: "Students must meet the school's attendance requirement to be eligible to sit examinations. In case of illness, submit a medical certificate from an authorized medical practitioner.",
    Icon: Medal,
  },
];

const requiredDocuments = [
  "Birth Certificate or other accepted date-of-birth record",
  "Transfer Certificate, where applicable",
  "Latest progress report or mark sheet",
  "Character and Conduct Certificate for students above Standard VI",
  "Any additional documents requested by the school",
];

const atAGlance = [
  {
    title: "Obtain the Admission Form",
    detail: "From the school office or online",
  },
  { title: "Submit the Completed Form", detail: "Attach required documents" },
  { title: "Entrance Test", detail: "Where required for the class" },
  {
    title: "Interview",
    detail: "Child and parent or guardian, where required",
  },
  {
    title: "Admission Confirmation",
    detail: "Subject to school policy and seat availability",
  },
];

export function AdmissionProcedurePage() {
  return (
    <main id="main-content" className="bg-[#fff9f6] text-[#101f50]">
      <section className="relative isolate flex min-h-[190px] items-center overflow-hidden bg-[#252b4e] sm:min-h-[215px]">
        <Image
          src="/img/schoolbuilding/satyam-school-building.jpeg"
          alt="Satyam International School campus"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[center_42%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#11162f]/95 via-[#11162f]/75 to-[#11162f]/10"
        />
        <div
          aria-hidden="true"
          className="absolute -left-28 -top-44 -z-10 size-[29rem] rounded-full border-[18px] border-[#f47712]/85"
        />
        <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex flex-wrap items-center gap-2 text-sm text-white/80"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span aria-hidden="true">›</span>
            <Link href="/online-admission-form" className="hover:text-white">
              Online Admission Form
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="text-white">
              Admission Procedure
            </span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Admission <span className="text-[#ff921f]">Procedure</span>
          </h1>
          <p className="mt-2 text-base text-white sm:text-lg">
            Step-by-step process for new admissions
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(310px,.85fr)]">
          <section aria-labelledby="admission-procedure-heading">
            <div className="mb-4 flex items-start gap-4 rounded-3xl border border-[#f5dfd1] bg-white/85 p-5 shadow-sm sm:p-6">
              <BookOpen
                size={46}
                weight="duotone"
                className="shrink-0 text-[#f47712]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <h2
                  id="admission-procedure-heading"
                  className="text-2xl font-bold sm:text-3xl"
                >
                  Admission Procedure
                </h2>
                <div
                  aria-hidden="true"
                  className="mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
                />
                <p className="mt-3 text-sm leading-6 text-[#252b4e] sm:text-base">
                  The admission process at Satyam International School is
                  designed to be clear and supportive. Please review these
                  instructions and contact the school office if you need
                  clarification.
                </p>
              </div>
            </div>
            <ol className="space-y-3">
              {procedureSteps.map(({ text, Icon }, index) => (
                <li
                  key={index}
                  className="grid grid-cols-[42px_40px_minmax(0,1fr)] items-start gap-3 rounded-2xl border border-[#f3ded3] bg-white/90 p-4 shadow-[0_10px_22px_-24px_rgba(227,96,5,.7)] sm:grid-cols-[48px_48px_minmax(0,1fr)] sm:gap-4 sm:p-5"
                >
                  <span className="grid size-10 place-items-center rounded-full bg-[#fff0e5] font-bold text-[#101f50] sm:size-11">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="grid size-10 place-items-center text-[#f47712] sm:size-11">
                    <Icon size={30} weight="duotone" aria-hidden="true" />
                  </span>
                  <p className="border-l border-[#f5b48b] pl-3 text-sm leading-5 text-[#17264f] sm:pl-5 sm:text-[15px] sm:leading-6">
                    {text}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <aside className="space-y-4">
            <section
              aria-labelledby="session-heading"
              className="rounded-3xl border border-[#f5dfd1] bg-white/90 p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <Plant
                  size={32}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h2 id="session-heading" className="text-xl font-bold">
                  Academic Session
                </h2>
              </div>
              <div className="mt-4 flex items-center gap-4 rounded-2xl bg-gradient-to-r from-[#fff0e5] to-[#fff8f2] p-4">
                <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-white text-[#f47712]">
                  <Buildings size={34} weight="duotone" aria-hidden="true" />
                </span>
                <p className="text-sm font-semibold leading-5">
                  New session usually begins in{" "}
                  <strong className="block text-2xl text-[#101f50]">
                    June
                  </strong>
                  <span className="font-normal">
                    Confirm dates with the school office.
                  </span>
                </p>
              </div>
            </section>

            <section
              aria-labelledby="steps-heading"
              className="rounded-3xl border border-[#f5dfd1] bg-white/90 p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <UsersThree
                  size={32}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h2 id="steps-heading" className="text-xl font-bold">
                  Admission at a Glance
                </h2>
              </div>
              <div
                aria-hidden="true"
                className="mb-4 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
              />
              <ol className="space-y-3">
                {atAGlance.map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f47712] text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">{step.title}</h3>
                      <p className="text-xs leading-5 text-[#596174]">
                        {step.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section
              aria-labelledby="documents-heading"
              className="rounded-3xl border border-[#f5dfd1] bg-white/90 p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <BookOpen
                  size={32}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h2 id="documents-heading" className="text-xl font-bold">
                  Required Documents
                </h2>
              </div>
              <div
                aria-hidden="true"
                className="mb-4 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
              />
              <ul className="space-y-3">
                {requiredDocuments.map((document) => (
                  <li
                    key={document}
                    className="flex items-start gap-2 text-sm leading-5 text-[#17264f]"
                  >
                    <CheckCircle
                      size={18}
                      weight="fill"
                      className="mt-0.5 shrink-0 text-[#f47712]"
                      aria-hidden="true"
                    />
                    {document}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-3xl border border-[#f5dfd1] bg-gradient-to-br from-[#fff2e9] to-white p-5">
              <h2 className="text-xl font-bold">Need Assistance?</h2>
              <p className="mt-2 text-sm leading-5 text-[#38415b]">
                For admission questions, contact the school office or begin an
                online enquiry.
              </p>
              <Link
                href="/online-admission-form"
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#f47712] to-[#df4a00] px-4 text-sm font-bold text-white"
              >
                Open Online Admission Form
              </Link>
            </section>
          </aside>
        </div>

        <section
          role="note"
          className="flex items-start gap-4 rounded-2xl border border-[#f5dfd1] bg-gradient-to-r from-[#fff0e5] to-white p-5"
        >
          <Medal
            size={34}
            weight="duotone"
            className="shrink-0 text-[#f47712]"
            aria-hidden="true"
          />
          <p className="text-sm leading-6 text-[#252b4e]">
            <strong className="text-[#101f50]">Important note:</strong>{" "}
            Admission is subject to the school’s current rules, eligibility
            requirements and seat availability. Please confirm current dates and
            requirements with the school office, as procedures may be updated.
          </p>
        </section>
      </div>
    </main>
  );
}
