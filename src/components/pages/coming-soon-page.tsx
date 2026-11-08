import Link from "next/link";

type ComingSoonPageProps = {
  title: string;
  breadcrumb: string[];
};

export function ComingSoonPage({ title, breadcrumb }: ComingSoonPageProps) {
  return (
    <main id="main-content" className="mx-auto max-w-5xl px-4 pb-20 pt-24 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="caption-2 mb-6 text-[#667085]">
        <Link href="/" className="hover:text-[#172B4D]">Home</Link>
        {breadcrumb.map((item) => (
          <span key={item}><span className="mx-2">/</span>{item}</span>
        ))}
      </nav>
      <section className="max-w-2xl rounded-2xl bg-white p-8 shadow-sm ring-1 ring-black/5 sm:p-10">
        <p className="caption-1 text-[#172B4D]">Satyam International School</p>
        <h1 className="heading-2 mt-3">{title}</h1>
        <p className="body-3 mt-5 text-[#667085]">
          This page is coming soon. We are preparing it and will publish it shortly.
        </p>
        <p className="body-6 mt-4 text-[#667085]">
          For urgent questions, call +91 9336950476 between 9:00 AM and 4:00 PM, Monday to Saturday.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/" className="school-button bg-[#172B4D] text-white">Back to home</Link>
          <a href="tel:+919336950476" className="school-button bg-[#E9EDF3] text-[#172B4D]">Call the school</a>
        </div>
      </section>
    </main>
  );
}
