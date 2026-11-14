"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  UserCircle,
} from "@phosphor-icons/react/dist/ssr";

const leaders = [
  {
    name: "Late Swami Nath Kushawaha",
    role: "Founder",
    initials: "SK",
    photo: "/img/Leaderphoto/founder-swami-nath-kushawaha.jpg",
    href: "/leadership/founder",
    note: "Founder of Satyam International School",
  },
  {
    name: "Mr. Satya Prakash Maurya",
    role: "Managing Director",
    initials: "SM",
    photo: "/img/Leaderphoto/managing-director-satya-prakash-maurya.jpeg",
    photoPosition: "50% 25%",
    href: "/about/directors-desk",
    note: "Guiding the school's leadership and development",
  },
  {
    name: "Mrs. Nirmala Yadav",
    role: "Principal",
    initials: "NY",
    href: "/about/principal-desk",
    note: "Leading teaching, learning and student life",
  },
  {
    name: "Mr. LAXMIDHAR JENA",
    role: "Vice Principal",
    initials: "LJ",
    photo: "/img/Leaderphoto/vice-principal-laxmidhar-jena.jpeg",
    photoPosition: "50% 42%",
    href: "/leadership/vice-principal",
    note: "Supporting academic and school operations",
  },
  {
    name: "Mr. Nafees Ansari",
    role: "Coordinator",
    initials: "NA",
    photo: "/img/Leaderphoto/coordinator.jpeg",
    photoPosition: "50% 15%",
    href: "/leadership/coordinator",
    note: "Coordinating school programmes and activities",
  },
  {
    name: "Miss. SHABEENA KHANAM",
    role: "Counselor",
    initials: "SK",
    photo: "/img/Leaderphoto/counsellor.jpeg",
    photoPosition: "50% 15%",
    href: "/leadership/counselor",
    note: "Supporting student wellbeing and a caring school community",
  },
  {
    name: "Mohit Pandey",
    role: "Activity Incharge",
    initials: "MP",
    photo: "/img/Leaderphoto/activity-incharge.jpeg",
    photoPosition: "50% 15%",
    href: "/leadership/activity-incharge",
    note: "Coordinating activities that enrich student life",
  },
];

export function ExecutiveLeadership() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const activeTrack = track;

    function onWheel(event: WheelEvent) {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      const target = Math.max(
        0,
        Math.min(
          activeTrack.scrollWidth - activeTrack.clientWidth,
          activeTrack.scrollLeft + event.deltaY,
        ),
      );
      if (target === activeTrack.scrollLeft) return;
      event.preventDefault();
      activeTrack.scrollLeft = target;
    }

    activeTrack.addEventListener("wheel", onWheel, { passive: false });
    return () => activeTrack.removeEventListener("wheel", onWheel);
  }, []);

  function moveTo(index: number) {
    const track = trackRef.current;
    const card = track?.children.item(index) as HTMLElement | null;
    if (!track || !card) return;
    track.scrollTo({
      left: card.offsetLeft - track.offsetLeft,
      behavior: "smooth",
    });
    setActiveIndex(index);
  }

  function updateActiveIndex() {
    const track = trackRef.current;
    if (!track) return;
    const children = Array.from(track.children) as HTMLElement[];
    const nearest = children.reduce(
      (best, card, index) =>
        Math.abs(card.offsetLeft - track.scrollLeft) <
        Math.abs(children[best].offsetLeft - track.scrollLeft)
          ? index
          : best,
      0,
    );
    setActiveIndex(nearest);
  }

  return (
    <section
      aria-labelledby="leadership-heading"
      className="relative overflow-hidden bg-[linear-gradient(135deg,#FAF3F0_0%,#FFFFFF_48%,#F7CCAC_100%)] px-5 py-14 sm:px-8 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="absolute -left-20 -top-24 size-64 rounded-full bg-orange-100/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 right-0 size-80 rounded-full bg-rose-100/60 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-[1440px] gap-9 lg:grid-cols-[0.78fr_2.22fr] lg:items-center lg:gap-12">
        <div>
          <p className="mb-3 flex items-center gap-3 text-sm font-bold uppercase tracking-[0.18em] text-orange-700">
            <span className="h-1 w-8 rounded-full bg-orange-600" /> Our
            Leadership
          </p>
          <h2
            id="leadership-heading"
            className="m-0 max-w-md text-4xl font-extrabold leading-[1.08] tracking-tight text-brand-deep sm:text-5xl"
          >
            Executive Leadership <span className="text-orange-600">Team</span>
          </h2>
          <p className="mt-5 max-w-md border-l-2 border-orange-600 pl-4 text-base leading-7 text-slate-700">
            Meet the people who guide Satyam International School with a shared
            commitment to education, character and student growth.
          </p>
          <div className="mt-7 flex gap-3">
            <button
              type="button"
              onClick={() => moveTo(Math.max(0, activeIndex - 1))}
              disabled={activeIndex === 0}
              aria-label="Previous leadership profile"
              className="grid size-12 place-items-center rounded-xl border border-orange-600 bg-orange-600 text-white shadow-md transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft size={21} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                moveTo(Math.min(leaders.length - 1, activeIndex + 1))
              }
              disabled={activeIndex === leaders.length - 1}
              aria-label="Next leadership profile"
              className="grid size-12 place-items-center rounded-xl border border-orange-600 bg-white text-orange-700 transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowRight size={21} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="min-w-0">
          <div
            ref={trackRef}
            onScroll={updateActiveIndex}
            className="flex snap-x snap-mandatory gap-5 overflow-x-auto overscroll-x-contain pb-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            aria-label="Executive leadership profiles. Use the mouse wheel to scroll."
          >
            {leaders.map((leader, index) => (
              <article
                key={leader.role}
                className={`group relative flex min-h-[390px] w-[min(82vw,330px)] shrink-0 snap-start flex-col items-center overflow-hidden rounded-[28px] border bg-white/90 p-5 text-center shadow-[0_18px_44px_-30px_rgba(227,96,5,.45)] transition duration-300 sm:w-[340px] sm:p-6 ${index === activeIndex ? "border-orange-400 ring-1 ring-orange-200" : "border-orange-100"}`}
              >
                <Link
                  href={leader.href}
                  className="absolute inset-0 z-10 rounded-[28px] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                  aria-label={`Read about ${leader.name}, ${leader.role}`}
                />
                <div className="relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[22px] bg-[radial-gradient(ellipse_at_top,#FDF9F7_0%,#F7CCAC_55%,#E9AE94_100%)]">
                  {leader.photo ? (
                    <Image
                      src={leader.photo}
                      alt={`${leader.name}, ${leader.role} at Satyam International School`}
                      fill
                      sizes="(max-width: 639px) 82vw, 340px"
                      style={{
                        objectPosition: leader.photoPosition || "50% 50%",
                      }}
                      className="object-cover"
                    />
                  ) : (
                    <>
                      <span
                        aria-hidden="true"
                        className="absolute -right-8 -top-12 size-36 rounded-full bg-orange-200/60 blur-xl"
                      />
                      <div className="relative grid size-32 place-items-center rounded-full border-4 border-white bg-gradient-to-br from-orange-500 to-orange-700 text-white shadow-lg sm:size-36">
                        <span className="text-3xl font-extrabold tracking-wide">
                          {leader.initials}
                        </span>
                      </div>
                    </>
                  )}
                  {!leader.photo && (
                    <span className="absolute bottom-[-1px] left-1/2 grid size-12 -translate-x-1/2 place-items-center rounded-2xl border-4 border-white bg-orange-600 text-white shadow-sm">
                      <UserCircle size={24} weight="fill" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <h3 className="mt-7 min-h-14 max-w-full text-xl font-extrabold leading-7 text-slate-950 sm:text-2xl">
                  {leader.name}
                </h3>
                <span className="mt-1 inline-flex min-h-8 items-center rounded-full bg-orange-100 px-5 text-sm font-bold text-orange-900">
                  {leader.role}
                </span>
                <span
                  aria-hidden="true"
                  className="my-4 flex items-center gap-2 text-orange-600"
                >
                  <i className="h-px w-5 bg-current" />
                  <GraduationCap size={17} weight="fill" />
                  <i className="h-px w-5 bg-current" />
                </span>
                <p className="mb-0 mt-auto max-w-[17rem] text-sm leading-6 text-slate-700">
                  {leader.note}
                </p>
              </article>
            ))}
          </div>
          <p className="mb-0 mt-2 text-center text-xs text-slate-500">
            Scroll with your mouse wheel or use the arrows to explore profiles.
          </p>
          <div
            className="mt-1 flex justify-center gap-2"
            aria-label="Choose leadership profile"
          >
            {leaders.map((leader, index) => (
              <button
                key={leader.role}
                type="button"
                onClick={() => moveTo(index)}
                aria-label={`Show ${leader.name}`}
                aria-current={activeIndex === index ? "true" : undefined}
                className={`size-3 rounded-full transition ${activeIndex === index ? "bg-orange-600" : "bg-orange-200 hover:bg-orange-400"}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
