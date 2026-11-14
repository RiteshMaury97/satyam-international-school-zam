import type { Metadata } from "next";
import Image from "next/image";
import { SiteBreadcrumb } from "@/components/shared/layout/Breadcrumb";
import { CbseResourceDirectory } from "./CbseResourceDirectory";

export const metadata: Metadata = {
  title: "Important CBSE Resources | Satyam International School",
  description:
    "Official CBSE portals, examination services, circulars, curricula, sample papers, and student resources.",
  alternates: { canonical: "/school-info/cbse-links" },
};

export default function CbseLinksPage() {
  return (
    <main id="main-content" className="min-h-[70vh] bg-[#fffaf6]">
      <header className="relative isolate overflow-hidden border-t-2 border-orange-600 bg-[#101d43] text-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_30%,rgba(58,78,132,0.6),transparent_48%)]" />
        <div className="absolute -right-16 bottom-0 -z-10 h-28 w-64 rounded-tl-[100%] bg-orange-600 sm:h-36 sm:w-96" />
        <div className="mx-auto grid min-h-[230px] max-w-[1500px] grid-cols-1 items-center gap-6 px-5 py-7 sm:px-8 md:min-h-[250px] md:grid-cols-[1fr_auto] md:py-8 lg:px-12">
          <div className="relative z-10">
            <SiteBreadcrumb
              className="mb-5 text-white/75 [&_a]:text-white/75 [&_a:hover]:text-white [&_[aria-current=page]]:text-orange-400"
              items={[
                { label: "Home", href: "/" },
                { label: "Resources", href: "/school-info/cbse-links" },
                { label: "Important CBSE Resources" },
              ]}
            />
            <p className="mb-1 text-xs font-extrabold uppercase tracking-[.14em] text-orange-400">
              Academic Resources
            </p>
            <h1 className="m-0 text-[clamp(2.35rem,5vw,3.5rem)] font-extrabold leading-[1.05] tracking-tight">
              Important CBSE Resources
            </h1>
            <span className="mt-3 block h-1 w-20 rounded-full bg-orange-500" />
            <p className="mb-0 mt-4 max-w-3xl text-sm leading-6 text-white/90 sm:text-base">
              Quick access to official CBSE websites, portals, circulars,
              syllabus, and academic resources.
            </p>
          </div>
          <div className="relative z-10 hidden size-40 place-items-center rounded-full border-4 border-white/90 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.3)] md:grid lg:size-48">
            <Image
              src="/img/Leaderphoto/CbseLogo.png"
              alt="Central Board of Secondary Education emblem"
              width={150}
              height={150}
              className="size-32 rounded-full object-cover lg:size-40"
              priority
            />
          </div>
        </div>
      </header>
      <CbseResourceDirectory />
    </main>
  );
}
