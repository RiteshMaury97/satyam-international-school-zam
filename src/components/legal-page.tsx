import Link from "next/link";
import {
  ChartNoAxesColumn,
  Cookie,
  Crosshair,
  Database,
  Bug,
  Info,
  Laptop,
  ListChecks,
  LockKeyhole,
  Mail,
  Scale,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

export function LegalPage({
  title,
  intro,
  sections,
  variant,
}: {
  title: string;
  intro: string;
  sections: { title: string; paragraphs: string[] }[];
  variant?: "cookie" | "security" | "terms";
}) {
  if (variant === "cookie" || variant === "security" || variant === "terms") {
    const sectionIcons =
      variant === "security"
        ? [Bug, Crosshair, Mail]
        : variant === "terms"
          ? [Laptop, ShieldCheck, Database, UsersRound, Scale]
          : [Database, ChartNoAxesColumn, UsersRound];
    const HeroIcon =
      variant === "security"
        ? LockKeyhole
        : variant === "terms"
          ? ListChecks
          : Cookie;
    return (
      <main
        id="main-content"
        className="relative isolate mx-auto min-h-[calc(100vh-10rem)] max-w-6xl overflow-hidden bg-[radial-gradient(ellipse_at_18%_8%,#fff4e9_0%,#fffaf6_38%,#ffffff_78%)] px-4 pb-28 pt-10 text-[#10234f] sm:px-6 sm:pt-12 lg:px-8"
      >
        <div className="relative z-10">
          <header className="relative mb-8 flex min-h-[150px] items-center justify-between gap-6 sm:mb-10 sm:min-h-[175px]">
            <div className="max-w-3xl">
              <p className="mb-2 flex items-center gap-4 text-xs font-extrabold uppercase tracking-[.14em] text-[#e85a00] sm:text-base">
                Satyam International School{" "}
                <span
                  aria-hidden="true"
                  className="h-1 w-12 rounded-full bg-[#e85a00]"
                />
              </p>
              <h1 className="m-0 text-3xl font-extrabold leading-tight tracking-tight text-[#10234f] sm:text-5xl lg:text-6xl">
                {title}
              </h1>
              <p className="mb-0 mt-4 max-w-3xl text-sm leading-6 text-[#10234f] sm:text-base sm:leading-7">
                {intro}
              </p>
            </div>
            <div
              aria-hidden="true"
              className="relative mr-2 hidden h-40 w-48 shrink-0 items-center justify-center rounded-[45%] bg-orange-100/75 sm:flex lg:mr-8 lg:h-44 lg:w-56"
            >
              <div className="absolute inset-x-5 bottom-5 top-4 flex items-center justify-center rounded-xl border-[5px] border-[#24334b] bg-gradient-to-b from-orange-100 to-white shadow-lg">
                <div className="absolute inset-x-0 top-0 h-5 rounded-t-md bg-[#ed9a55]" />
                <HeroIcon
                  size={69}
                  strokeWidth={1.8}
                  className="mt-4 text-[#e85a00]"
                />
              </div>
              <span className="absolute bottom-2 right-0 flex h-14 w-14 items-center justify-center rounded-full bg-[#e85a00] text-white shadow-md">
                <ShieldCheck size={34} />
              </span>
              <span className="absolute -left-2 top-10 h-20 w-8 -rotate-45 rounded-full bg-orange-400/80" />
              <span className="absolute -right-3 top-7 h-16 w-7 rotate-45 rounded-full bg-orange-300/80" />
              <Laptop className="absolute bottom-0 h-5 w-44 text-[#24334b]" />
            </div>
          </header>

          <div className="space-y-5 sm:space-y-7">
            {sections.map((section, index) => {
              const Icon = sectionIcons[index] ?? Info;
              return (
                <section
                  key={section.title}
                  className="grid gap-5 rounded-2xl border-2 border-orange-200 bg-white/75 p-5 shadow-[0_16px_35px_-30px_rgba(16,35,79,.5)] sm:grid-cols-[130px_1fr] sm:items-center sm:gap-7 sm:p-6 lg:p-7"
                >
                  <div className="flex items-center justify-center sm:min-h-full sm:border-r sm:border-orange-200 sm:pr-7">
                    <span className="flex size-20 items-center justify-center rounded-2xl bg-orange-50 text-[#e85a00] sm:size-[92px]">
                      <Icon size={48} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                  </div>
                  <div>
                    <h2 className="m-0 text-xl font-extrabold tracking-tight text-[#10234f] sm:text-2xl">
                      {section.title}
                    </h2>
                    {section.paragraphs.map((paragraph) => (
                      <p
                        key={paragraph}
                        className="mb-0 mt-2 text-sm leading-6 text-[#172b50] sm:text-base sm:leading-7"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          <div className="mt-8 flex items-start gap-3 text-sm leading-6 text-[#10234f] sm:mt-9 sm:items-center sm:text-base">
            <Info
              size={23}
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-[#e85a00] sm:mt-0"
            />
            <p className="m-0">
              Questions? Contact{" "}
              <a
                className="font-bold text-[#d94e00] underline decoration-orange-400 underline-offset-4"
                href="mailto:sischoolzam@gmail.com"
              >
                sischoolzam@gmail.com
              </a>{" "}
              or visit our{" "}
              <Link
                className="font-bold text-[#d94e00] underline decoration-orange-400 underline-offset-4"
                href="/contact/contact-us"
              >
                Contact Us page
              </Link>
              .
            </p>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-10 -left-8 h-24 w-[38%] rotate-[-5deg] rounded-[50%] bg-orange-300/80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-14 left-[12%] h-24 w-[42%] rounded-[50%] bg-orange-100/90"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-12 right-[-4%] h-28 w-[34%] rotate-[4deg] rounded-[50%] bg-orange-300/75"
        />
      </main>
    );
  }

  return (
    <main
      id="main-content"
      className="mx-auto max-w-4xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16"
    >
      <p className="text-sm font-bold uppercase tracking-[.14em] text-orange-700">
        Satyam International School
      </p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#142456] sm:text-5xl">
        {title}
      </h1>
      <p className="mt-5 max-w-3xl text-base leading-7 text-slate-700">
        {intro}
      </p>
      <div className="mt-8 space-y-4">
        {sections.map((section) => (
          <section
            key={section.title}
            className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm sm:p-7"
          >
            <h2 className="m-0 text-xl font-bold text-[#142456]">
              {section.title}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph}
                className="mb-0 mt-3 text-sm leading-7 text-slate-700"
              >
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
      <p className="mt-8 text-sm text-slate-600">
        Questions? Contact{" "}
        <a
          className="font-semibold text-orange-700 underline"
          href="mailto:sischoolzam@gmail.com"
        >
          sischoolzam@gmail.com
        </a>{" "}
        or visit our{" "}
        <Link
          className="font-semibold text-orange-700 underline"
          href="/contact/contact-us"
        >
          Contact Us page
        </Link>
        .
      </p>
    </main>
  );
}
