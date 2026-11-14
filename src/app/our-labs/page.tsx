import type { Metadata } from "next";
import { GalleryPhotoGrid } from "@/components/gallery/gallery-photo-grid";
import type { GalleryPhoto } from "@/lib/gallery-data";
import { pageMetadata } from "@/lib/seo";

const labPhotos: GalleryPhoto[] = [
  {
    id: "computer-lab-session",
    title: "Students learning in the computer lab",
    publicId: "",
    secureUrl: "/img/Lab/computer-lab-session.jpeg",
  },
  ...Array.from({ length: 6 }, (_, index) => {
    const number = String(index + 1).padStart(2, "0");
    return {
      id: `science-lab-activity-${number}`,
      title: `Students working on a science lab activity ${index + 1}`,
      publicId: "",
      secureUrl: `/img/Lab/science-lab-activity-${number}.jpeg`,
    };
  }),
  {
    id: "microscope-observation",
    title: "Microscope observation in the biology lab",
    publicId: "",
    secureUrl: "/img/Lab/microscope-observation.jpeg",
  },
  {
    id: "science-group-practical",
    title: "Students taking part in a group science practical",
    publicId: "",
    secureUrl: "/img/Lab/science-group-practical.jpeg",
  },
  {
    id: "biology-anatomy-model",
    title: "Learning with a biology anatomy model",
    publicId: "",
    secureUrl: "/img/Lab/biology-anatomy-model.jpeg",
  },
  {
    id: "virtual-reality-learning",
    title: "Exploring virtual reality learning",
    publicId: "",
    secureUrl: "/img/Lab/virtual-reality-learning.jpeg",
  },
  {
    id: "microscope-practical",
    title: "Student using a microscope during a practical",
    publicId: "",
    secureUrl: "/img/Lab/microscope-practical.jpeg",
  },
];

export const metadata: Metadata = pageMetadata(
  "Our Labs",
  "See students learning and exploring through practical work in the Satyam International School labs.",
  "/our-labs",
);

export default function OurLabsPage() {
  return (
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8"
    >
      <GalleryPhotoGrid
        albumTitle="Our Labs"
        photos={labPhotos}
        backHref="/"
        backLabel="Home"
      />
    </main>
  );
}
