"use client";

import {
  ArrowRight,
  ChevronLeft as CaretLeft,
  ChevronRight as CaretRight,
  Pause,
  Play,
} from "lucide-react";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const slides = [
  {
    src: "/img/school-festival-celebration.jpg",
    alt: "Students and school community celebrating a festival at Satyam International School",
    eyebrow: "Satyam International School · Lodipur, Zamania",
    title: "Inspiring Minds,",
    accent: "Building Futures.",
    description:
      "We nurture talent, instill values and prepare students for a brighter tomorrow.",
  },
  {
    src: "/img/school-cultural-performance-stage.jpg",
    alt: "Students performing on stage at a Satyam International School cultural event",
    eyebrow: "Celebrating creativity and expression",
    title: "Every Talent,",
    accent: "A Brighter Future.",
    description:
      "From the classroom to the stage, students have space to discover what they can do.",
  },
  {
    src: "/img/school-annual-day-group-photo.jpg",
    alt: "Satyam International School students and staff together at the annual day",
    eyebrow: "A community growing together",
    title: "Learn Together,",
    accent: "Achieve Together.",
    description:
      "A welcoming school community helps every child build confidence, discipline and curiosity.",
  },
  {
    src: "/img/student-cultural-program-wide.jpg",
    alt: "Students participating in a cultural programme at Satyam International School",
    eyebrow: "Learning goes beyond the classroom",
    title: "Discover, Create,",
    accent: "And Shine.",
    description:
      "School activities give students meaningful opportunities to learn, collaborate and grow.",
  },
  {
    src: "/img/Events/youth-for-democracy-2026/youth-for-democracy-2026-062.jpg",
    alt: "Satyam International School students holding certificates after the Youth for Democracy programme",
    eyebrow: "Youth for Democracy 2026 ? Student voice in action",
    title: "Young Voices,",
    accent: "Stronger Democracy.",
    description:
      "Our students explored civic values, shared ideas and celebrated active citizenship together.",
  },
];

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [pausedForHover, setPausedForHover] = useState(false);
  const [pausedForFocus, setPausedForFocus] = useState(false);

  useEffect(() => {
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const stopForReducedMotion = () => {
      if (motionPreference.matches) setAutoPlay(false);
    };
    stopForReducedMotion();
    motionPreference.addEventListener("change", stopForReducedMotion);
    return () =>
      motionPreference.removeEventListener("change", stopForReducedMotion);
  }, []);

  useEffect(() => {
    if (!autoPlay || pausedForHover || pausedForFocus) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [activeIndex, autoPlay, pausedForFocus, pausedForHover]);

  const slide = slides[activeIndex];

  return (
    <section
      className="relative isolate flex min-h-[500px] items-center overflow-hidden bg-brand-deep text-white sm:min-h-[570px] lg:min-h-[610px]"
      aria-roledescription="carousel"
      aria-label="Life at Satyam International School"
      onMouseEnter={() => setPausedForHover(true)}
      onMouseLeave={() => setPausedForHover(false)}
      onFocusCapture={() => setPausedForFocus(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPausedForFocus(false);
        }
      }}
    >
      {slides.map((item, index) => (
        <Image
          key={item.src}
          src={item.src}
          alt={index === activeIndex ? item.alt : ""}
          fill
          priority={index === 0}
          sizes="100vw"
          aria-hidden={index !== activeIndex}
          className={`-z-20 object-cover object-center transition-opacity duration-700 motion-reduce:transition-none ${index === activeIndex ? "opacity-100" : "opacity-0"}`}
        />
      ))}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(19,19,37,.94)_0%,rgba(37,43,78,.82)_38%,rgba(37,43,78,.33)_74%,rgba(19,19,37,.18)_100%)]"
      />

      <div className="mx-auto w-full max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
        <div className="max-w-[700px]" key={slide.src}>
          <p className="mb-4 text-xs font-bold uppercase tracking-[.2em] text-brand-frosted-2 sm:text-sm">
            {slide.eyebrow}
          </p>
          <h1 className="m-0 text-[clamp(2.8rem,6vw,5rem)] font-bold leading-[1.02] tracking-[-.045em]">
            {slide.title}
            <br />
            <span className="text-brand-accent">{slide.accent}</span>
          </h1>
          <p className="mt-6 max-w-[580px] text-base leading-7 text-white/90 sm:text-lg sm:leading-8">
            {slide.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/about/about-school"
              className="btn btn-primary min-h-12 rounded-full px-6"
            >
              Explore Our School <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link
              href="/online-admission-form"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/80 px-6 text-sm font-semibold text-white transition hover:bg-white hover:text-brand-deep"
            >
              Online Admission
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-5 mx-auto flex max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <div
          className="flex items-center gap-2"
          aria-label="Choose a hero slide"
        >
          {slides.map((item, index) => (
            <button
              key={item.src}
              type="button"
              aria-label={`Show slide ${index + 1} of ${slides.length}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => setActiveIndex(index)}
              className={`size-3 rounded-full border border-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${index === activeIndex ? "bg-white" : "bg-transparent hover:bg-white/60"}`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous hero slide"
            onClick={() =>
              setActiveIndex((activeIndex + slides.length - 1) % slides.length)
            }
            className="grid size-10 place-items-center rounded-full border border-white/50 bg-black/20 text-white transition hover:bg-white hover:text-brand-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <CaretLeft size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next hero slide"
            onClick={() => setActiveIndex((activeIndex + 1) % slides.length)}
            className="grid size-10 place-items-center rounded-full border border-white/50 bg-black/20 text-white transition hover:bg-white hover:text-brand-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <CaretRight size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={
              autoPlay ? "Pause automatic slides" : "Resume automatic slides"
            }
            aria-pressed={!autoPlay}
            onClick={() => {
              const shouldPlay = !autoPlay;
              setAutoPlay(shouldPlay);
              if (shouldPlay) {
                setPausedForHover(false);
                setPausedForFocus(false);
              }
            }}
            className="grid size-10 place-items-center rounded-full border border-white/50 bg-black/20 text-white transition hover:bg-white hover:text-brand-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {autoPlay ? (
              <Pause size={17} aria-hidden="true" />
            ) : (
              <Play size={17} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
