"use client";

import {
  ArrowRight,
  ChevronLeft as CaretLeft,
  ChevronRight as CaretRight,
  Pause,
  Play,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

const gallery = [
  {
    src: "/img/Events/youth-for-democracy-2026/youth-for-democracy-2026-027.jpg",
    alt: "Students presenting a democracy themed rangoli to teachers",
    title: "Youth for Democracy: student creativity",
  },
  {
    src: "/img/Events/youth-for-democracy-2026/youth-for-democracy-2026-019.jpg",
    alt: "Students attending the Youth for Democracy programme at school",
    title: "Youth for Democracy: learning together",
  },
  {
    src: "/img/Events/youth-for-democracy-2026/youth-for-democracy-2026-064.jpg",
    alt: "Students displaying certificates after the Youth for Democracy programme",
    title: "Youth for Democracy: student achievements",
  },
  {
    src: "/img/Events/youth-for-democracy-2026/youth-for-democracy-2026-083.jpg",
    alt: "Students and teachers gathered around a democracy themed rangoli",
    title: "Youth for Democracy: ideas in colour",
  },
  {
    src: "/img/school-community-panel-discussion.jpg",
    alt: "Staff and guests speaking during a school gathering",
    title: "School community gathering",
  },
  {
    src: "/img/students-classroom-discussion.jpg",
    alt: "Students sitting together during a classroom discussion",
    title: "Classroom conversations",
  },
  {
    src: "/img/students-school-event-group.jpg",
    alt: "Students and staff gathered for a school event",
    title: "Together at school",
  },
  {
    src: "/img/school-community-celebration.jpg",
    alt: "Families and students gathered in the school courtyard for a celebration",
    title: "Our school community",
  },
  {
    src: "/img/student-recognition-ceremony.jpg",
    alt: "Students and teachers gathered for a recognition ceremony",
    title: "Recognising achievement",
  },
  {
    src: "/img/teacher-supporting-young-student.jpg",
    alt: "A teacher encouraging a young student at school",
    title: "A little encouragement",
  },
  {
    src: "/img/students-classroom-learning.jpg",
    alt: "Students taking part in a classroom learning session",
    title: "Learning together",
  },
  {
    src: "/img/classroom-presentation.jpg",
    alt: "Students attending a classroom presentation at school",
    title: "Classroom presentation",
  },
  {
    src: "/img/students-independence-day-performance.jpg",
    alt: "Young students taking part in an Independence Day performance",
    title: "Celebrating our nation",
  },
  {
    src: "/img/students-school-project.jpg",
    alt: "Children participating in a collaborative school activity",
    title: "Learning by doing",
  },
  {
    src: "/img/students-classroom-activity.jpg",
    alt: "Students working together during a classroom activity",
    title: "Curiosity in action",
  },
  {
    src: "/img/students-school-assembly.jpg",
    alt: "Students seated together at a school assembly",
    title: "School assembly",
  },
  {
    src: "/img/student-independence-day-portrait.jpg",
    alt: "A young student dressed for an Independence Day celebration",
    title: "A day to remember",
  },
  {
    src: "/img/students-independence-day-art.jpg",
    alt: "Students displaying handmade crafts in the colours of the Indian flag",
    title: "Creative celebrations",
  },
  {
    src: "/img/students-outdoor-water-activity.jpg",
    alt: "Students enjoying a supervised outdoor water activity",
    title: "Outdoor activities",
  },
  {
    src: "/img/independence-day-school-celebration.jpg",
    alt: "Students celebrating Independence Day together on stage",
    title: "Independence Day celebration",
  },
  {
    src: "/img/students-indoor-play-activity.jpg",
    alt: "Young children taking part in an indoor play activity",
    title: "Play and discovery",
  },
  {
    src: "/img/students-school-outing.jpg",
    alt: "Students travelling together on a school outing",
    title: "Learning beyond school",
  },
  {
    src: "/img/school-community-outing.jpg",
    alt: "A school community member during an outdoor visit",
    title: "An outdoor visit",
  },
  {
    src: "/img/students-cultural-dance-performance.jpg",
    alt: "Students in colourful traditional clothing performing a dance",
    title: "Celebrating our culture",
  },
  {
    src: "/img/school-annual-day-group-photo.jpg",
    alt: "Students and staff gathered on stage at the annual day programme",
    title: "Annual day together",
  },
  {
    src: "/img/school-cultural-event-stage.jpg",
    alt: "A decorated stage prepared for a school cultural event",
    title: "A school celebration",
  },
  {
    src: "/img/student-cultural-dance-portrait.jpg",
    alt: "A student in costume during a cultural dance performance",
    title: "A moment on stage",
  },
  {
    src: "/img/students-cultural-costume-performance.jpg",
    alt: "Students in coordinated costumes during a school performance",
    title: "Performing together",
  },
  {
    src: "/img/students-group-cultural-dance.jpg",
    alt: "Students performing a group cultural dance",
    title: "A celebration of culture",
  },
  {
    src: "/img/school-cultural-performance-stage.jpg",
    alt: "Students performing on a decorated school stage",
    title: "Stage performances",
  },
  {
    src: "/img/students-cultural-dance-stage.jpg",
    alt: "Students performing a dance at an evening school event",
    title: "An evening of talent",
  },
  {
    src: "/img/school-annual-day-cultural-performance.jpg",
    alt: "Students performing a cultural dance at the school annual day",
    title: "Annual day performances",
  },
  {
    src: "/img/annual-day-stage-dance.jpg",
    alt: "Students dancing on stage during the annual day programme",
    title: "Celebrating student talent",
  },
];

export function SchoolGalleryCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) setAutoScroll(false);
    };
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!autoScroll || paused) return;
    const timer = window.setInterval(() => {
      const track = trackRef.current;
      const firstCard = track?.firstElementChild as HTMLElement | null;
      if (!track || !firstCard) return;

      const step = firstCard.getBoundingClientRect().width + 12;
      const end = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft + step >= end - 4) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoScroll, paused, reducedMotion]);

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    const firstCard = track?.firstElementChild as HTMLElement | null;
    if (!track || !firstCard) return;

    const step = firstCard.getBoundingClientRect().width + 12;
    const end = track.scrollWidth - track.clientWidth;
    if (direction > 0 && track.scrollLeft + step >= end - 4) {
      track.scrollTo({
        left: 0,
        behavior: reducedMotion ? "instant" : "smooth",
      });
    } else if (direction < 0 && track.scrollLeft <= 4) {
      track.scrollTo({
        left: end,
        behavior: reducedMotion ? "instant" : "smooth",
      });
    } else {
      track.scrollBy({
        left: direction * step,
        behavior: reducedMotion ? "instant" : "smooth",
      });
    }
  }

  return (
    <section
      className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10"
      aria-labelledby="school-gallery-heading"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2
            id="school-gallery-heading"
            className="m-0 text-3xl font-bold tracking-tight text-brand-deep sm:text-4xl"
          >
            School Gallery
          </h2>
          <p className="mb-0 mt-2 text-sm text-text-secondary">
            Capturing moments, celebrating achievements
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Previous gallery photos"
            onClick={() => move(-1)}
            className="grid size-10 place-items-center rounded-full border border-border bg-white text-brand-deep shadow-sm transition hover:border-brand-sky hover:text-brand-action focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-sky"
          >
            <CaretLeft size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next gallery photos"
            onClick={() => move(1)}
            className="grid size-10 place-items-center rounded-full border border-border bg-white text-brand-deep shadow-sm transition hover:border-brand-sky hover:text-brand-action focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-sky"
          >
            <CaretRight size={19} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={
              autoScroll
                ? "Pause automatic gallery scrolling"
                : "Resume automatic gallery scrolling"
            }
            aria-pressed={!autoScroll}
            onClick={() => {
              const shouldScroll = !autoScroll;
              setAutoScroll(shouldScroll);
              if (shouldScroll) setPaused(false);
            }}
            className="grid size-10 place-items-center rounded-full border border-border bg-white text-brand-deep shadow-sm transition hover:border-brand-sky hover:text-brand-action focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-sky"
          >
            {autoScroll ? (
              <Pause size={17} aria-hidden="true" />
            ) : (
              <Play size={17} aria-hidden="true" />
            )}
          </button>
          <Link
            href="/sis-memories"
            className="btn btn-primary ml-1 min-h-10 rounded-full px-4 sm:px-5"
          >
            <span className="hidden sm:inline">View All Gallery</span>
            <span className="sm:hidden">All Photos</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        tabIndex={0}
        aria-label="School photos. Use the arrow controls to move through the gallery."
      >
        {gallery.map((item) => (
          <Link
            href="/sis-memories"
            key={item.src}
            aria-label={`${item.title}. Open the school memories gallery.`}
            className="group relative aspect-[1.15/1] w-[82%] shrink-0 snap-start overflow-hidden rounded-xl bg-slate-100 shadow-sm sm:w-[46%] lg:w-[31%] xl:w-[24%]"
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              sizes="(max-width: 639px) 82vw, (max-width: 1023px) 46vw, (max-width: 1279px) 31vw, 24vw"
              className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent px-3 pb-3 pt-12 text-sm font-semibold text-white">
              {item.title}
            </span>
          </Link>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Automatic gallery scrolling{" "}
        {autoScroll && !paused ? "is on" : "is paused"}.
      </p>
    </section>
  );
}
