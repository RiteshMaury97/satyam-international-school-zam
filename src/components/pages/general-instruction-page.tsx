import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle,
  GraduationCap,
  Plant,
  ShieldCheck,
  UsersThree,
  XCircle,
} from "@phosphor-icons/react/dist/ssr";

const principles = [
  {
    title: "Discipline",
    text: "Maintain good conduct in and outside the campus.",
    Icon: GraduationCap,
    tone: "orange",
  },
  {
    title: "Punctuality",
    text: "Be regular and punctual to school and classes.",
    Icon: BookOpen,
    tone: "blue",
  },
  {
    title: "Respect",
    text: "Be courteous and respectful towards teachers and peers.",
    Icon: UsersThree,
    tone: "green",
  },
  {
    title: "Safety",
    text: "Follow all safety and security instructions.",
    Icon: ShieldCheck,
    tone: "rose",
  },
  {
    title: "Responsibility",
    text: "Care for school property and keep the campus clean.",
    Icon: Plant,
    tone: "gold",
  },
];

const schoolGuidelines = [
  "Wear the prescribed school uniform and carry your ID card each school day.",
  "Maintain cleanliness and good personal hygiene.",
  "Use polite and respectful language throughout the school campus.",
  "Keep classrooms, corridors and school grounds clean and tidy.",
  "Follow the instructions of teachers and school authorities.",
  "Take care of school books, furniture and other property.",
  "Report any concern or indiscipline to a teacher.",
];

const studentInstructions = [
  "Arrive on time and attend classes regularly.",
  "Bring books, notebooks and required learning materials.",
  "Complete homework and assignments on time.",
  "Participate positively in school activities.",
  "Show good behaviour and consideration for others.",
];

const parentInstructions = [
  "Support regular attendance and punctuality.",
  "Help your child come to school in the prescribed uniform.",
  "Check that required books and materials are packed daily.",
  "Stay in touch with teachers about your child’s learning.",
  "Use the school office for questions or requests.",
];

const dos = [
  "Be punctual and attend regularly.",
  "Wear a neat and clean uniform.",
  "Keep your surroundings clean.",
  "Respect teachers, staff and fellow students.",
  "Follow school rules and safety instructions.",
];

const donts = [
  "Do not use mobile phones during school hours without permission.",
  "Do not bully or behave disrespectfully.",
  "Do not damage school property.",
  "Do not bring prohibited or unsafe items.",
  "Do not leave the campus without permission.",
];

const toneClasses: Record<string, string> = {
  orange: "bg-[#fff1e8] text-[#e36005]",
  blue: "bg-[#edf4ff] text-[#3477c8]",
  green: "bg-[#eff8eb] text-[#4d8f2c]",
  rose: "bg-[#fff0f0] text-[#d92d20]",
  gold: "bg-[#fff7e5] text-[#df7205]",
};

function CheckList({
  items,
  variant = "default",
}: {
  items: string[];
  variant?: "default" | "do" | "dont";
}) {
  const Icon = variant === "dont" ? XCircle : CheckCircle;
  const color = variant === "dont" ? "text-[#e52b20]" : "text-[#ed5a00]";
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-3 text-sm leading-5 text-[#17264f] sm:text-[15px]"
        >
          <Icon
            size={19}
            weight="fill"
            className={`mt-0.5 shrink-0 ${color}`}
            aria-hidden="true"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function GeneralInstructionPage() {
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
            <Link href="/about/about-school" className="hover:text-white">
              About Us
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="text-white">
              General Instruction
            </span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            General <span className="text-[#ff921f]">Instruction</span>
          </h1>
          <p className="mt-2 text-base text-white sm:text-lg">
            School guidelines, rules and important instructions
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <section
          aria-labelledby="guidelines-intro"
          className="rounded-3xl border border-[#f5dfd1] bg-white/80 p-5 shadow-[0_15px_40px_-32px_rgba(227,96,5,.45)] sm:p-7"
        >
          <div className="flex items-start gap-4 sm:gap-5">
            <BookOpen
              size={48}
              weight="duotone"
              className="shrink-0 text-[#f47712]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <h2
                id="guidelines-intro"
                className="text-2xl font-bold tracking-tight text-[#101f50] sm:text-3xl"
              >
                General Instruction &amp; School Guidelines
              </h2>
              <div
                aria-hidden="true"
                className="mt-2 h-0.5 w-full bg-gradient-to-r from-[#f47712] to-transparent"
              />
              <p className="mt-3 max-w-5xl text-sm leading-6 text-[#252b4e] sm:text-base">
                These guidelines help students, parents and visitors support a
                safe, respectful and positive learning environment at Satyam
                International School.
              </p>
            </div>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {principles.map(({ title, text, Icon, tone }) => (
              <article
                key={title}
                className="rounded-2xl border border-[#f3e4dc] bg-white p-4 text-center shadow-sm"
              >
                <div
                  className={`mx-auto grid size-12 place-items-center rounded-xl ${toneClasses[tone]}`}
                >
                  <Icon size={30} weight="duotone" aria-hidden="true" />
                </div>
                <h3 className="mt-2 font-bold text-[#101f50]">{title}</h3>
                <p className="mt-1 text-sm leading-5 text-[#38415b]">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-2">
          <section
            aria-labelledby="school-guidelines-heading"
            className="rounded-3xl border border-[#f5dfd1] bg-white/85 p-5 shadow-sm sm:p-6"
          >
            <h2
              id="school-guidelines-heading"
              className="text-2xl font-bold text-[#101f50]"
            >
              School Guidelines
            </h2>
            <div
              aria-hidden="true"
              className="mb-4 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
            />
            <CheckList items={schoolGuidelines} />
          </section>
          <section
            aria-labelledby="community-instructions-heading"
            className="rounded-3xl border border-[#f5dfd1] bg-white/85 p-5 shadow-sm sm:p-6"
          >
            <h2
              id="community-instructions-heading"
              className="text-2xl font-bold text-[#101f50]"
            >
              Instructions for Students &amp; Parents
            </h2>
            <div
              aria-hidden="true"
              className="mb-4 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <h3 className="mb-3 inline-flex rounded-full bg-gradient-to-r from-[#f47712] to-[#e64d00] px-5 py-2 text-sm font-bold text-white">
                  For Students
                </h3>
                <CheckList items={studentInstructions} />
              </div>
              <div>
                <h3 className="mb-3 inline-flex rounded-full bg-[#fff0e5] px-5 py-2 text-sm font-bold text-[#a74408]">
                  For Parents
                </h3>
                <CheckList items={parentInstructions} />
              </div>
            </div>
          </section>
        </div>

        <section
          aria-labelledby="dos-donts-heading"
          className="rounded-3xl border border-[#f5dfd1] bg-white/85 p-5 shadow-sm sm:p-6"
        >
          <h2
            id="dos-donts-heading"
            className="text-2xl font-bold text-[#101f50]"
          >
            Do’s and Don’ts
          </h2>
          <div
            aria-hidden="true"
            className="mb-4 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
          />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#dceccd] bg-[#f2faed] p-4">
              <h3 className="mb-3 text-lg font-bold text-[#438b22]">Do’s</h3>
              <CheckList items={dos} variant="do" />
            </div>
            <div className="rounded-2xl border border-[#f2d1cc] bg-[#fff2ef] p-4">
              <h3 className="mb-3 text-lg font-bold text-[#c42d23]">Don’ts</h3>
              <CheckList items={donts} variant="dont" />
            </div>
          </div>
          <p className="mt-4 text-sm leading-6 text-[#4d566b]">
            For a question about these instructions, please contact the school
            office or speak with your class teacher.
          </p>
        </section>
      </div>
    </main>
  );
}
