import Link from "next/link";
import {
  ArrowLeft,
  Crown,
  Quotes,
  ShieldCheck,
  Star,
  Trophy,
  User,
} from "@phosphor-icons/react/dist/ssr";

const studentLeaders = [
  {
    name: "Geet Maurya",
    role: "School Head (Girls)",
    detail: "School Head (Girls)",
    initials: "GM",
    message:
      "It is a great honour and privilege to serve as the Head Girl of Satyam International School. Being the Head Girl is not just a position, but a responsibility to lead by example, help others, and contribute to the growth and success of our school. “Be confident, stay disciplined, respect others, and always shine with your own light!” ✨",
    icon: Star,
  },
  {
    name: "Nikhil Singh",
    role: "Vice Captain (Boys)",
    detail: "Vice Captain (Boys)",
    initials: "NS",
    message:
      "It is a great honour to serve as the Vice Captain of our school. I believe that discipline, teamwork, respect, and dedication are the pillars of success. “Unity is our strength, discipline is our identity, and success is our goal!”",
    icon: Star,
  },
  {
    name: "Aliya Raushan",
    role: "Disciplinary Incharge",
    detail: "Disciplinary Incharge",
    initials: "AR",
    message:
      "Discipline is the foundation of a successful student life. As Discipline Incharges, we request all students to maintain proper discipline, follow school rules, respect teachers, and behave politely with everyone.",
    icon: ShieldCheck,
  },
  {
    name: "Aqlima Khanam",
    role: "Sports Captain",
    detail: "Sports Captain",
    initials: "AK",
    message:
      "I encourage all students to participate actively in sports and physical activities. Always respect your coaches, teachers, teammates, and opponents. Remember, winning is not everything; giving your best, learning from mistakes, and never giving up are the true qualities of a sportsperson. “Play with passion, compete with confidence, and win with sportsmanship!”",
    icon: Trophy,
  },
  {
    name: "Aruhi Jaiswal",
    role: "Vice Sports Captain",
    detail: "Vice Sports Captain",
    initials: "AJ",
    message:
      "I encourage all students to participate actively in sports and physical activities. Always respect your coaches, teachers, teammates, and opponents. Maintain discipline on the playground, follow the rules, and support your teammates in every situation. “Never give up, play as a team, and always give your best!”",
    icon: Trophy,
  },
];

function StudentPortrait({
  initials,
  featured = false,
}: {
  initials: string;
  featured?: boolean;
}) {
  return (
    <div
      aria-label={`Portrait placeholder for ${initials}`}
      role="img"
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-[28px] border-4 border-white bg-[radial-gradient(ellipse_at_top,#FDF9F7_0%,#F7CCAC_58%,#E9AE94_100%)] shadow-md ${featured ? "h-64 w-56 sm:h-72 sm:w-64" : "h-64 w-40 sm:w-44"}`}
    >
      <span
        aria-hidden="true"
        className="absolute -bottom-8 size-52 rounded-full bg-orange-500 shadow-[0_0_0_18px_rgba(227,96,5,.1)]"
      />
      <span
        className={`relative grid place-items-center rounded-full border-4 border-white bg-gradient-to-br from-orange-500 to-orange-700 font-extrabold tracking-wide text-white shadow-xl ${featured ? "size-32 text-4xl" : "size-24 text-3xl"}`}
      >
        {initials}
      </span>
      <User
        size={25}
        weight="fill"
        aria-hidden="true"
        className="absolute bottom-2 right-2 text-orange-700"
      />
    </div>
  );
}

export function StudentLeadershipPage() {
  return (
    <main
      id="main-content"
      className="relative overflow-hidden bg-[linear-gradient(135deg,#FAF3F0_0%,#FFFFFF_48%,#F7CCAC_100%)] px-5 py-10 sm:px-8 sm:py-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 -top-32 size-80 rounded-full bg-orange-200/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-24 size-72 rounded-full bg-slate-200/60 blur-3xl"
      />
      <div className="relative mx-auto max-w-[1440px]">
        <header className="mb-10 text-center sm:mb-14">
          <p className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-orange-700">
            <span aria-hidden="true" className="h-px w-7 bg-orange-500" />
            <Crown size={20} weight="fill" aria-hidden="true" />
            Satyam International School
            <span aria-hidden="true" className="h-px w-7 bg-orange-500" />
          </p>
          <h1 className="mt-3 text-4xl font-extrabold leading-tight tracking-tight text-brand-deep sm:text-6xl">
            Our <span className="text-orange-600">Student Leaders</span>
          </h1>
          <p className="mx-auto mt-3 max-w-3xl text-base leading-7 text-slate-700 sm:text-xl">
            Student leaders, role models and the voice of our student community.
          </p>
          <span
            aria-hidden="true"
            className="mx-auto mt-5 block h-1 w-28 rounded-full bg-gradient-to-r from-orange-400 via-orange-600 to-orange-400"
          />
        </header>

        <section
          aria-labelledby="captain-name"
          className="grid gap-7 rounded-[30px] border border-orange-100 bg-white/90 p-5 shadow-[0_22px_60px_-38px_rgba(227,96,5,.5)] sm:p-8 lg:grid-cols-[0.85fr_1fr_1.4fr] lg:items-center lg:gap-9"
        >
          <div className="flex justify-center lg:justify-start">
            <StudentPortrait initials="SK" featured />
          </div>
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-r-full rounded-l-xl bg-gradient-to-r from-orange-600 to-orange-700 px-4 py-2 text-sm font-bold text-white shadow-sm">
              <Crown size={18} weight="fill" aria-hidden="true" /> School Head
              (Boys)
            </span>
            <h2
              id="captain-name"
              className="mt-4 text-3xl font-extrabold leading-tight text-brand-deep sm:text-4xl"
            >
              Sonu Kushawaha
            </h2>
            <p className="mb-0 mt-3 flex items-center justify-center gap-2 text-base font-medium text-slate-700 lg:justify-start">
              <User
                size={19}
                weight="fill"
                aria-hidden="true"
                className="text-orange-600"
              />{" "}
              School Head (Boys)
            </p>
            <span
              aria-hidden="true"
              className="mx-auto mt-5 block h-1 w-20 rounded-full bg-orange-500 lg:mx-0"
            />
          </div>
          <blockquote className="relative m-0 rounded-[26px] bg-[linear-gradient(135deg,#F7CCAC,#FAF3F0)] p-6 sm:p-8">
            <Quotes
              size={34}
              weight="fill"
              aria-hidden="true"
              className="text-orange-600"
            />
            <h2 className="mt-1 text-xl font-extrabold text-brand-deep sm:text-2xl">
              Student Leaders’ Message
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-800">
              Dear Students,
            </p>
            <p className="mb-0 mt-2 text-base leading-7 text-slate-800">
              It is a great honour and privilege to serve as the Head Boy of
              Satyam International School. As the Head Boy, I believe that
              leadership is not about giving orders, but about setting a good
              example, helping others, and taking responsibility. “Be a leader
              by example, believe in yourself, and always strive for
              excellence!”
            </p>
            <Quotes
              size={28}
              weight="fill"
              aria-hidden="true"
              className="ml-auto mt-3 rotate-180 text-orange-600"
            />
          </blockquote>
        </section>

        <section
          aria-label="Student leadership team"
          className="mt-8 grid gap-5 md:grid-cols-2"
        >
          {studentLeaders.map(
            ({ name, role, detail, initials, message, icon: Icon }) => (
              <article
                key={role}
                className="grid gap-5 rounded-[28px] border border-orange-100 bg-white/90 p-4 shadow-[0_18px_44px_-34px_rgba(227,96,5,.5)] sm:grid-cols-[minmax(130px,.8fr)_1.2fr] sm:items-center sm:p-5 md:last:col-span-2 md:last:mx-auto md:last:w-full md:last:max-w-[calc(50%_-_0.625rem)]"
              >
                <div className="flex justify-center">
                  <StudentPortrait initials={initials} />
                </div>
                <div>
                  <span className="inline-flex items-center gap-2 rounded-r-full rounded-l-lg bg-brand-deep px-3 py-2 text-sm font-bold text-white">
                    <span className="grid size-7 place-items-center rounded-md bg-orange-600">
                      <Icon size={17} weight="fill" aria-hidden="true" />
                    </span>
                    {role}
                  </span>
                  <h2 className="mt-3 text-2xl font-extrabold leading-tight text-brand-deep">
                    {name}
                  </h2>
                  <p className="mb-0 mt-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                    <User
                      size={17}
                      weight="fill"
                      aria-hidden="true"
                      className="text-orange-600"
                    />{" "}
                    {detail}
                  </p>
                  <div className="my-4 h-px bg-gradient-to-r from-orange-500 to-orange-100" />
                  <h3 className="flex items-center gap-1 text-base font-extrabold text-orange-700">
                    <Quotes size={18} weight="fill" aria-hidden="true" />{" "}
                    Message
                  </h3>
                  <p className="mb-0 mt-1 text-sm leading-6 text-slate-700">
                    {message}
                  </p>
                </div>
              </article>
            ),
          )}
        </section>

        <div className="mt-10 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-semibold text-brand-deep transition hover:border-orange-400 hover:bg-orange-50"
          >
            <ArrowLeft size={17} aria-hidden="true" /> Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
