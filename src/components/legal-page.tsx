import Link from "next/link";

export function LegalPage({
  title,
  intro,
  sections,
}: {
  title: string;
  intro: string;
  sections: { title: string; paragraphs: string[] }[];
}) {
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
