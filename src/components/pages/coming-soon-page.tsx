import Link from "next/link";
import { SiteBreadcrumb } from "@/components/shared/layout/Breadcrumb";

type ComingSoonPageProps = {
  title: string;
  breadcrumb: string[];
};

export function ComingSoonPage({ title, breadcrumb }: ComingSoonPageProps) {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-5xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
    >
      <SiteBreadcrumb
        className="mb-6"
        items={breadcrumb.map((label, index) => ({
          label,
          ...(index === 0 ? { href: "/school-info" } : {}),
        }))}
      />
      <section className="max-w-2xl rounded-2xl bg-white p-8 shadow-sm ring-1 ring-black/5 sm:p-10">
        <p className="text-sm font-medium leading-5 text-brand-deep">
          Satyam International School
        </p>
        <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
          {title}
        </h1>
        <p className="text-base font-normal leading-6 mt-5 text-text-muted">
          This page is coming soon. We are preparing it and will publish it
          shortly.
        </p>
        <p className="text-sm font-normal leading-5 mt-4 text-text-muted">
          For urgent questions, call +91 91258 84343 between 9:00 AM and 2:00
          PM, Monday to Saturday.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-outline">
            Back to home
          </Link>
          <a href="tel:+919125884343" className="btn btn-secondary">
            Call the school
          </a>
        </div>
      </section>
    </main>
  );
}
