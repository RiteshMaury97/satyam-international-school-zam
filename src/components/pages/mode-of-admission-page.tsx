import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Buildings,
  CheckCircle,
  GraduationCap,
  Medal,
  Plant,
  ShieldCheck,
  UsersThree,
  XCircle,
} from "@phosphor-icons/react/dist/ssr";

const process = [
  "Obtain the prescribed admission form from the school office or website.",
  "Submit the completed form with all required documents.",
  "Complete an entrance test or interaction, as applicable to the class and seat availability.",
  "Attend an interview with the child and parent or guardian, where required.",
  "Admission is confirmed according to school policy and seat availability.",
];

const documents = [
  "Two recent passport-size photographs of the child.",
  "Date-of-birth certificate from the Municipal Corporation, Village authority or Hospital record. Affidavits are not accepted.",
  "Proof of the parent’s or guardian’s highest educational qualification.",
  "Category Certificate, where applicable.",
  "Aadhaar Card of the child.",
];

const classTen = [
  "Curriculum follows the applicable NCERT/CBSE pattern.",
  "Board examination: Class 10 (Secondary).",
  "Focus on conceptual understanding and overall development.",
  "Prepares students for higher secondary education.",
];

const classTwelve = [
  "Higher Secondary (Class 12) with stream options, subject to availability.",
  "Board examination: Class 12 (Senior Secondary).",
  "Academic and career-oriented subject combinations.",
  "Prepares students for higher education and professional pathways.",
];

const streams = [
  {
    name: "Commerce",
    tone: "orange",
    summary:
      "For students interested in business, finance, management and economics.",
    subjects:
      "Accountancy, Business Studies, Economics, English and Mathematics, as offered.",
  },
  {
    name: "PCM",
    tone: "blue",
    summary: "A pathway towards engineering, technology and applied sciences.",
    subjects: "Physics, Chemistry, Mathematics and English.",
  },
  {
    name: "PCB",
    tone: "green",
    summary:
      "A pathway towards medical, life science and biotechnology fields.",
    subjects: "Physics, Chemistry, Biology and English.",
  },
  {
    name: "PCMB",
    tone: "purple",
    summary:
      "A broader science combination for students considering multiple pathways.",
    subjects: "Physics, Chemistry, Mathematics, Biology and English.",
  },
];

const dos = [
  "Attend regularly and arrive in a clean, tidy uniform.",
  "Begin the school day with the assembly prayer.",
  "Practise orderly conduct and queue patiently.",
  "Keep classrooms and the campus clean.",
  "Participate positively in school activities.",
  "Hand in belongings found on campus to the school office.",
  "Treat school books, furniture and property with care.",
  "Use English for school communication where required.",
];

const donts = [
  "Do not run or shout in school corridors.",
  "Do not use abusive or disrespectful language.",
  "Do not come late to school.",
  "Do not use mobile phones or wear prohibited ornaments on campus.",
  "Do not miss classes unnecessarily.",
  "Do not leave school without permission.",
  "Do not use hair colour, cosmetics or distracting hairstyles at school.",
  "Do not damage furniture, charts, walls or other school property.",
];

const tones: Record<string, string> = {
  orange: "bg-[#fff3e8] border-[#f5dfd1]",
  blue: "bg-[#eef5ff] border-[#d8e7fb]",
  green: "bg-[#eff8eb] border-[#dceccd]",
  purple: "bg-[#f5efff] border-[#e3d6fb]",
};

function BulletList({
  items,
  negative = false,
}: {
  items: string[];
  negative?: boolean;
}) {
  const Icon = negative ? XCircle : CheckCircle;
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-2 text-sm leading-5 text-[#17264f]"
        >
          <Icon
            size={18}
            weight="fill"
            className={`mt-0.5 shrink-0 ${negative ? "text-[#dd382c]" : "text-[#ed690b]"}`}
            aria-hidden="true"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

export function ModeOfAdmissionPage() {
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
            <Link
              href="/school-info/academic-system"
              className="hover:text-white"
            >
              School Info
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="text-white">
              Mode of Admission
            </span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Mode of <span className="text-[#ff921f]">Admission</span>
          </h1>
          <p className="mt-2 text-base text-white sm:text-lg">
            Admission process, class information, streams and school rules
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <section
          aria-labelledby="mode-heading"
          className="rounded-3xl border border-[#f5dfd1] bg-white/85 p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-start gap-4">
            <BookOpen
              size={44}
              weight="duotone"
              className="shrink-0 text-[#f47712]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <h2 id="mode-heading" className="text-2xl font-bold sm:text-3xl">
                Mode of Admission
              </h2>
              <div
                aria-hidden="true"
                className="mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
              />
              <p className="mt-3 text-sm leading-6 text-[#252b4e] sm:text-base">
                Registration for Nursery and LKG begins from 16 January. The
                child must be three years old by 31 March for Nursery admission.
                Admission is based on the school’s eligibility criteria,
                entrance assessment and seat availability. Contact the school
                office to confirm current dates and requirements.
              </p>
            </div>
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          <section
            aria-labelledby="process-heading"
            className="rounded-3xl border border-[#f5dfd1] bg-white/90 p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center gap-3">
              <Buildings
                size={32}
                weight="duotone"
                className="text-[#f47712]"
                aria-hidden="true"
              />
              <h2
                id="process-heading"
                className="text-xl font-bold sm:text-2xl"
              >
                Admission Process
              </h2>
            </div>
            <div
              aria-hidden="true"
              className="mb-4 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
            />
            <ol className="space-y-2">
              {process.map((item, index) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#f47712] font-bold text-white">
                    {index + 1}
                  </span>
                  <p className="flex-1 rounded-xl bg-[#fff4eb] px-4 py-2 text-sm font-medium leading-5 text-[#17264f]">
                    {item}
                  </p>
                </li>
              ))}
            </ol>
          </section>
          <section
            aria-labelledby="documents-heading"
            className="rounded-3xl border border-[#f5dfd1] bg-white/90 p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck
                size={32}
                weight="duotone"
                className="text-[#f47712]"
                aria-hidden="true"
              />
              <h2
                id="documents-heading"
                className="text-xl font-bold sm:text-2xl"
              >
                Documents Required
              </h2>
            </div>
            <div
              aria-hidden="true"
              className="mb-4 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
            />
            <BulletList items={documents} />
            <p className="mt-4 rounded-xl bg-[#fff0e5] p-4 text-sm leading-5 text-[#583719]">
              <strong>Note:</strong> Details on the Aadhaar Card should match
              the birth certificate at registration. Contact the school office
              if any record needs correction.
            </p>
          </section>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {[
            { title: "Class 10 (Secondary)", items: classTen },
            { title: "Class 12 (Senior Secondary)", items: classTwelve },
          ].map((group) => (
            <section
              key={group.title}
              className="rounded-3xl border border-[#f5dfd1] bg-white/90 p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <GraduationCap
                  size={34}
                  weight="duotone"
                  className="text-[#f47712]"
                  aria-hidden="true"
                />
                <h2 className="text-xl font-bold sm:text-2xl">{group.title}</h2>
              </div>
              <div
                aria-hidden="true"
                className="mb-4 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
              />
              <BulletList items={group.items} />
            </section>
          ))}
        </div>

        <section aria-labelledby="streams-heading">
          <div className="mb-4 flex items-center gap-3">
            <BookOpen
              size={36}
              weight="duotone"
              className="text-[#f47712]"
              aria-hidden="true"
            />
            <div>
              <h2
                id="streams-heading"
                className="text-2xl font-bold sm:text-3xl"
              >
                Streams in Class 11–12
              </h2>
              <p className="mt-1 text-sm text-[#38415b]">
                Stream and subject availability is confirmed by the school for
                each academic year.
              </p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {streams.map((stream) => (
              <article
                key={stream.name}
                className={`rounded-2xl border p-5 shadow-sm ${tones[stream.tone]}`}
              >
                <div className="flex items-center gap-3">
                  <Plant
                    size={30}
                    weight="duotone"
                    className="text-[#e36005]"
                    aria-hidden="true"
                  />
                  <h3 className="text-xl font-bold">{stream.name} Stream</h3>
                </div>
                <p className="mt-3 text-sm leading-5 text-[#38415b]">
                  {stream.summary}
                </p>
                <h4 className="mt-4 rounded-full bg-white/75 px-3 py-1.5 text-center text-sm font-bold">
                  Core subjects
                </h4>
                <p className="mt-2 text-sm leading-5 text-[#17264f]">
                  {stream.subjects}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="conduct-heading"
          className="rounded-3xl border border-[#f5dfd1] bg-white/85 p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck
              size={38}
              weight="duotone"
              className="text-[#f47712]"
              aria-hidden="true"
            />
            <div>
              <h2 id="conduct-heading" className="text-2xl font-bold">
                Code of Conduct
              </h2>
              <p className="mt-1 text-sm leading-5 text-[#38415b]">
                School rules help maintain a safe, respectful and focused
                learning environment for everyone.
              </p>
            </div>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#dceccd] bg-[#f2faed] p-4">
              <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#438b22]">
                <CheckCircle size={23} weight="fill" aria-hidden="true" />
                Do’s
              </h3>
              <BulletList items={dos} />
            </div>
            <div className="rounded-2xl border border-[#f2d1cc] bg-[#fff2ef] p-4">
              <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-[#c42d23]">
                <XCircle size={23} weight="fill" aria-hidden="true" />
                Don’ts
              </h3>
              <BulletList items={donts} negative />
            </div>
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-3">
          <section className="rounded-2xl border border-[#f5dfd1] bg-white/90 p-5">
            <div className="flex items-center gap-3">
              <UsersThree
                size={30}
                weight="duotone"
                className="text-[#f47712]"
                aria-hidden="true"
              />
              <h2 className="text-xl font-bold">Re-admission</h2>
            </div>
            <p className="mt-3 text-sm leading-5 text-[#38415b]">
              Re-admission is considered by the Principal subject to the
              availability of a seat. Students who have been struck off the
              rolls may be required to pay applicable admission and other fees.
            </p>
          </section>
          <section className="rounded-2xl border border-[#f5dfd1] bg-white/90 p-5">
            <div className="flex items-center gap-3">
              <ArrowLeft
                size={30}
                className="text-[#f47712]"
                aria-hidden="true"
              />
              <h2 className="text-xl font-bold">Withdrawals</h2>
            </div>
            <p className="mt-3 text-sm leading-5 text-[#38415b]">
              A parent or guardian seeking to withdraw a student should submit a
              written request to the school office in advance. The school will
              advise on the applicable notice period, dues and Transfer
              Certificate process.
            </p>
          </section>
          <section className="rounded-2xl border border-[#f5dfd1] bg-white/90 p-5">
            <div className="flex items-center gap-3">
              <Medal
                size={30}
                weight="duotone"
                className="text-[#f47712]"
                aria-hidden="true"
              />
              <h2 className="text-xl font-bold">Leave &amp; Attendance</h2>
            </div>
            <div className="mt-3">
              <BulletList
                items={[
                  "Students are expected to maintain the school’s required attendance to be eligible for examinations.",
                  "A leave application should be submitted by the parent or guardian. Longer absence due to illness should be supported by a medical certificate.",
                ]}
              />
            </div>
          </section>
        </div>

        <section
          role="note"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#f5dfd1] bg-gradient-to-r from-[#fff0e5] to-white p-5"
        >
          <div className="flex items-start gap-3">
            <Medal
              size={32}
              weight="duotone"
              className="shrink-0 text-[#f47712]"
              aria-hidden="true"
            />
            <p className="text-sm leading-6 text-[#252b4e]">
              <strong className="text-[#101f50]">Important note:</strong>{" "}
              Admission requirements, subject offerings, fees and dates may
              change. Please confirm current details with the school before
              applying.
            </p>
          </div>
          <Link
            href="/online-admission-form"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#f47712] to-[#df4a00] px-5 text-sm font-bold text-white"
          >
            Online Admission Form <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </section>
      </div>
    </main>
  );
}
