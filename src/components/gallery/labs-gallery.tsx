"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Atom,
  Beaker,
  BookOpen,
  Boxes,
  ChevronRight,
  Cpu,
  FlaskConical,
  Home,
  Microscope,
  Monitor,
  Orbit,
  Sparkles,
  TestTubes,
  Users,
  View,
} from "lucide-react";
import { GalleryImage } from "@/components/gallery/gallery-image";
import { GalleryLightbox } from "@/components/gallery/gallery-lightbox";
import type { GalleryPhoto } from "@/lib/gallery-data";

const photos: (GalleryPhoto & {
  category: string;
  label: string;
  icon: typeof Monitor;
})[] = [
  {
    id: "computer-lab-session",
    title: "Students learning in the computer lab",
    label: "Computer Lab",
    category: "Computer Lab",
    icon: Monitor,
    publicId: "",
    secureUrl: "/img/Lab/computer-lab-session.jpeg",
  },
  {
    id: "science-lab-01",
    title: "Students working on a science lab activity",
    label: "Science Lab",
    category: "Science Lab",
    icon: FlaskConical,
    publicId: "",
    secureUrl: "/img/Lab/science-lab-activity-01.jpeg",
  },
  {
    id: "science-lab-02",
    title: "Students exploring a physics experiment",
    label: "Physics Lab",
    category: "Physics Lab",
    icon: Atom,
    publicId: "",
    secureUrl: "/img/Lab/science-lab-activity-02.jpeg",
  },
  {
    id: "science-group-practical",
    title: "Students building and testing an innovation project",
    label: "Innovation Lab",
    category: "Innovation Lab",
    icon: Sparkles,
    publicId: "",
    secureUrl: "/img/Lab/science-group-practical.jpeg",
  },
  {
    id: "science-lab-03",
    title: "Students conducting a chemistry practical",
    label: "Chemistry Lab",
    category: "Chemistry Lab",
    icon: TestTubes,
    publicId: "",
    secureUrl: "/img/Lab/science-lab-activity-03.jpeg",
  },
  {
    id: "science-lab-04",
    title: "Students learning through a biology activity",
    label: "Biology Lab",
    category: "Biology Lab",
    icon: Orbit,
    publicId: "",
    secureUrl: "/img/Lab/science-lab-activity-04.jpeg",
  },
  {
    id: "science-lab-05",
    title: "Hands-on experimental learning",
    label: "Experimental Lab",
    category: "Science Lab",
    icon: Boxes,
    publicId: "",
    secureUrl: "/img/Lab/science-lab-activity-05.jpeg",
  },
  {
    id: "microscope-observation",
    title: "Students observing specimens under a microscope",
    label: "Research Lab",
    category: "Biology Lab",
    icon: Microscope,
    publicId: "",
    secureUrl: "/img/Lab/microscope-observation.jpeg",
  },
  {
    id: "science-lab-06",
    title: "Students collaborating on a science investigation",
    label: "Collaborative Lab",
    category: "Science Lab",
    icon: Users,
    publicId: "",
    secureUrl: "/img/Lab/science-lab-activity-06.jpeg",
  },
  {
    id: "biology-anatomy-model",
    title: "Learning with a biology anatomy model",
    label: "STEM Lab",
    category: "Innovation Lab",
    icon: Cpu,
    publicId: "",
    secureUrl: "/img/Lab/biology-anatomy-model.jpeg",
  },
  {
    id: "virtual-reality-learning",
    title: "Exploring virtual reality learning",
    label: "VR & Simulation Lab",
    category: "Innovation Lab",
    icon: View,
    publicId: "",
    secureUrl: "/img/Lab/virtual-reality-learning.jpeg",
  },
  {
    id: "microscope-practical",
    title: "Student using a microscope during a practical",
    label: "Advanced Lab",
    category: "Biology Lab",
    icon: BookOpen,
    publicId: "",
    secureUrl: "/img/Lab/microscope-practical.jpeg",
  },
];

const categories = [
  { name: "All Labs", icon: Boxes },
  { name: "Computer Lab", icon: Monitor },
  { name: "Science Lab", icon: FlaskConical },
  { name: "Physics Lab", icon: Atom },
  { name: "Chemistry Lab", icon: TestTubes },
  { name: "Biology Lab", icon: Orbit },
  { name: "Innovation Lab", icon: Beaker },
];

export function LabsGallery() {
  const [activeCategory, setActiveCategory] = useState("All Labs");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const visiblePhotos = useMemo(
    () =>
      activeCategory === "All Labs"
        ? photos
        : photos.filter((photo) => photo.category === activeCategory),
    [activeCategory],
  );

  return (
    <main
      id="main-content"
      className="relative isolate min-h-screen overflow-hidden bg-[#fffdfa] pb-16 pt-8 text-[#10234f] sm:pt-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[340px] bg-[radial-gradient(ellipse_at_72%_0%,rgba(255,111,0,0.12),transparent_38%),radial-gradient(ellipse_at_28%_18%,rgba(255,226,204,0.5),transparent_42%)]"
      />
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex items-center gap-2 text-sm font-medium"
        >
          <Link
            href="/"
            aria-label="Home"
            className="inline-flex items-center gap-2 text-[#f26512] hover:text-[#d94f00]"
          >
            <Home size={19} strokeWidth={2.5} />
            <span className="text-[#10234f]">Home</span>
          </Link>
          <ChevronRight
            size={15}
            className="text-slate-400"
            aria-hidden="true"
          />
          <span aria-current="page">Our Labs</span>
        </nav>

        <header className="relative mb-8 flex min-h-[112px] items-center overflow-hidden rounded-[28px] border border-orange-100/80 bg-white/80 px-5 py-6 shadow-[0_14px_45px_rgba(35,48,76,0.04)] sm:px-8">
          <div className="mr-5 hidden h-[88px] w-[88px] shrink-0 place-items-center rounded-[22px] bg-orange-50 text-[#f26512] sm:grid">
            <FlaskConical size={49} strokeWidth={1.7} />
          </div>
          <div className="min-w-0 border-l-[3px] border-[#f26512] pl-5">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-[#f26512]">
              Discover • Experiment • Create
            </p>
            <h1 className="m-0 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Our <span className="text-[#f26512]">Labs</span>
            </h1>
            <p className="mb-0 mt-2 max-w-3xl text-sm leading-6 text-slate-700 sm:text-base">
              Modern, well-equipped labs that encourage hands-on learning,
              experimentation and innovation across subjects.
            </p>
          </div>
          <div
            aria-hidden="true"
            className="ml-auto hidden shrink-0 items-center gap-5 pr-4 text-orange-200 lg:flex"
          >
            <FlaskConical size={108} strokeWidth={1.1} />
            <Atom size={86} strokeWidth={1.1} />
          </div>
        </header>

        <div
          role="group"
          aria-label="Filter labs by subject"
          className="mb-8 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]"
        >
          {categories.map(({ name, icon: Icon }) => {
            const selected = activeCategory === name;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  setActiveCategory(name);
                  setActiveIndex(null);
                }}
                className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 ${selected ? "border-[#f26512] bg-[#f26512] text-white shadow-md shadow-orange-200/70" : "border-slate-200 bg-white/90 text-[#10234f] hover:border-orange-300 hover:text-[#e95700]"}`}
              >
                <Icon
                  size={20}
                  strokeWidth={2}
                  className={selected ? "" : "text-[#f26512]"}
                />
                {name}
              </button>
            );
          })}
        </div>

        <section
          aria-label={`${activeCategory} photos`}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 lg:gap-4"
        >
          {visiblePhotos.map((photo, index) => {
            const Icon = photo.icon;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Open photo: ${photo.title}`}
                className="group relative aspect-[1.18] overflow-hidden rounded-xl bg-slate-200 text-left shadow-[0_3px_12px_rgba(15,35,79,0.12)] ring-1 ring-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 sm:aspect-[1.12] lg:aspect-[1.22]"
              >
                <GalleryImage
                  photo={photo}
                  sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.045]"
                />
                <span className="absolute inset-x-0 bottom-0 flex min-h-[72px] items-center gap-3 bg-gradient-to-t from-[#071a39]/95 via-[#071a39]/75 to-transparent px-4 pb-3 pt-7 text-white">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#ff8a24] bg-[#071a39]/85 text-white">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="text-base font-bold tracking-tight drop-shadow-sm">
                    {photo.label}
                  </span>
                </span>
              </button>
            );
          })}
        </section>
      </div>
      {activeIndex !== null && (
        <GalleryLightbox
          photos={visiblePhotos}
          activeIndex={activeIndex}
          onClose={() => setActiveIndex(null)}
          onChange={setActiveIndex}
        />
      )}
    </main>
  );
}
