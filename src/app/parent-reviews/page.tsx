import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  HeartHandshake,
  MessageCircleHeart,
  ShieldCheck,
  Sprout,
} from "lucide-react";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "Parent Reviews",
  "Share feedback about your family's experience at Satyam International School, Zamania.",
  "/parent-reviews",
);

const topics = [
  {
    title: "Learning and academics",
    description: "Tell us about your child's learning experience and progress.",
    Icon: BookOpenCheck,
  },
  {
    title: "Teacher support",
    description: "Share feedback about communication, guidance, and care.",
    Icon: HeartHandshake,
  },
  {
    title: "Student development",
    description: "Let us know how activities and opportunities support growth.",
    Icon: Sprout,
  },
  {
    title: "School community",
    description:
      "Describe your family's day-to-day experience with the school.",
    Icon: MessageCircleHeart,
  },
];

export default function ParentReviewsPage() {
  return (
    <main
      id="main-content"
      className="overflow-hidden bg-[#fffaf6] text-[#122451]"
    >
      <section className="relative isolate overflow-hidden border-b border-orange-100">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-[radial-gradient(ellipse_at_75%_20%,#ffe0bf_0%,transparent_38%),linear-gradient(115deg,#fffaf6_0%,#fff_52%,#fff0e2_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-28 top-8 -z-10 size-[30rem] rounded-full bg-[#ff9a3d]/20 blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1fr_1.05fr] lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#ffead5] px-4 py-2 text-sm font-bold text-[#71350c]">
              <MessageCircleHeart size={17} aria-hidden="true" /> Parent Reviews
            </span>
            <h1 className="mt-6 text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
              What our <span className="text-[#102452]">parents</span>{" "}
              <span className="text-[#ed5b0b]">say</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-[#303a57] sm:text-xl">
              Every family has a different school journey. We welcome your
              honest feedback about learning, student life, and your experience
              with Satyam International School.
            </p>
            <Link
              href="/contact/enquiry"
              className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#ef5d0a] px-6 py-3 font-bold text-white shadow-lg shadow-orange-900/10 transition hover:bg-[#d64c00] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
            >
              Share your experience <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <p className="mt-3 text-sm text-[#5b6276]">
              Your message goes to the school team through the enquiry form.
            </p>
          </div>
          <div className="relative mx-auto w-full max-w-2xl">
            <div
              aria-hidden="true"
              className="absolute -inset-4 rotate-2 rounded-[2rem] bg-gradient-to-br from-orange-300/60 to-orange-100/30"
            />
            <div className="relative aspect-[1.35] overflow-hidden rounded-[1.7rem] border-4 border-white shadow-2xl shadow-[#392616]/15">
              <Image
                src="/img/school-community-celebration.jpg"
                alt="Students and families gathered at a Satyam International School community celebration"
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111c3c]/65 via-transparent to-transparent" />
              <p className="absolute bottom-5 left-5 right-5 text-lg font-bold text-white sm:text-xl">
                A school community grows through listening.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="reviews-heading"
        className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16"
      >
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#e75a0b]">
            Parent voices
          </p>
          <h2
            id="reviews-heading"
            className="mt-3 text-3xl font-black tracking-tight sm:text-4xl"
          >
            Parent Reviews
          </h2>
          <p className="mt-3 text-base leading-7 text-[#4b536b]">
            We’re preparing this space for feedback shared by our school
            families.
          </p>
        </div>
        <div className="mx-auto mt-8 max-w-4xl rounded-3xl border border-dashed border-[#efb88f] bg-white/80 px-6 py-10 text-center shadow-sm sm:px-10">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#fff0e1] text-[#e75a0b]">
            <MessageCircleHeart size={28} aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-xl font-extrabold">
            Your experience can help other families
          </h3>
          <p className="mx-auto mt-2 max-w-2xl leading-7 text-[#50586f]">
            There are no parent reviews published here yet. If you’d like to
            share feedback, send it to the school team and it can be considered
            for this page.
          </p>
          <Link
            href="/contact/enquiry"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e75a0b] px-5 py-2.5 font-bold text-[#c94b05] transition hover:bg-orange-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
          >
            Write a review <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section className="border-y border-orange-100 bg-gradient-to-b from-[#fff4e9] to-[#fffaf6]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
              What would you like to share?
            </h2>
            <p className="mt-3 leading-7 text-[#4b536b]">
              Feedback can cover any part of your family’s experience. These
              prompts are only a starting point.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {topics.map(({ title, description, Icon }) => (
              <article
                key={title}
                className="rounded-2xl border border-[#f2d5c3] bg-white p-5 shadow-sm"
              >
                <span className="flex size-12 items-center justify-center rounded-2xl bg-[#fff0e1] text-[#e75a0b]">
                  <Icon size={25} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-extrabold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#50586f]">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#fff0e1] text-[#e75a0b]">
            <ShieldCheck size={26} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-extrabold">
              Please protect student privacy
            </h2>
            <p className="mt-1 max-w-2xl leading-6 text-[#50586f]">
              Avoid including private student details in feedback submitted for
              public sharing. Contact the school directly for personal or
              sensitive concerns.
            </p>
          </div>
        </div>
        <Link
          href="/contact/enquiry"
          className="inline-flex shrink-0 items-center gap-2 font-bold text-[#c94b05] hover:underline"
        >
          Contact the school <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
