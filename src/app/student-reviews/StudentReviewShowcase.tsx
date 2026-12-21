"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Heart,
  LoaderCircle,
  MessageCircleHeart,
  Rocket,
  Sprout,
  Star,
  Trophy,
  UsersRound,
} from "lucide-react";

type Review = {
  id: string;
  name: string;
  role: "parent" | "student";
  classStream: string;
  rating: number;
  review: string;
  media: { type: "image" | "video"; url: string } | null;
};

const highlights = [
  { label: "Quality Education", Icon: GraduationCap },
  { label: "Supportive Teachers", Icon: UsersRound },
  { label: "Learning Resources", Icon: BookOpen },
  { label: "Personal Growth", Icon: Sprout },
  { label: "Co-Curricular Opportunities", Icon: Trophy },
];

const values = [
  { label: "Student Trusted", Icon: Award },
  { label: "Active Student Community", Icon: UsersRound },
  { label: "Skill & Leadership Development", Icon: Rocket },
  { label: "Overall Holistic Growth", Icon: BookOpen },
];

const parentHighlights = [
  { label: "Academic Excellence", Icon: GraduationCap },
  { label: "Caring Teachers", Icon: UsersRound },
  { label: "Overall Development", Icon: Sprout },
  { label: "Safe & Supportive Campus", Icon: Heart },
];

const parentValues = [
  { label: "Trusted by Parents", Icon: Award },
  { label: "Student-Centric Approach", Icon: UsersRound },
  { label: "Consistent Academic Growth", Icon: Trophy },
  { label: "Safe, Caring & Inclusive Environment", Icon: Heart },
];

export function StudentReviewShowcase({
  role = "student",
}: {
  role?: "student" | "parent";
}) {
  const isParent = role === "parent";
  const reviewHighlights = isParent ? parentHighlights : highlights;
  const reviewValues = isParent ? parentValues : values;
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [start, setStart] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/reviews", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data.reviews as Review[];
      })
      .then((items) => {
        if (active) setReviews(items.filter((item) => item.role === role));
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [role]);

  const average = useMemo(
    () =>
      reviews.length
        ? (
            reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length
          ).toFixed(1)
        : "—",
    [reviews],
  );
  const visibleReviews = useMemo(() => {
    if (!reviews.length) return [];
    return Array.from(
      { length: Math.min(3, reviews.length) },
      (_, offset) => reviews[(start + offset) % reviews.length],
    );
  }, [reviews, start]);

  function move(direction: number) {
    if (reviews.length > 1)
      setStart(
        (current) => (current + direction + reviews.length) % reviews.length,
      );
  }

  return (
    <div className="relative isolate overflow-hidden bg-[#fffaf5] text-[#10234f]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[-10%] -z-10 h-64 w-[42%] rounded-[50%] bg-gradient-to-br from-orange-500 via-orange-400 to-amber-300"
      />
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-8 sm:px-8 lg:px-10 lg:pt-12">
        <section className="grid items-center gap-8 lg:grid-cols-[.82fr_1.18fr]">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-[#ffead4] px-4 py-2 text-sm font-extrabold text-[#44250e]">
              <GraduationCap size={19} className="text-orange-700" />{" "}
              {isParent ? "Parent Reviews" : "Student Reviews"}
            </span>
            <h1 className="mt-5 max-w-xl text-5xl font-black leading-[.98] tracking-[-.045em] sm:text-6xl lg:text-[4.5rem]">
              {isParent ? "What Our" : "Voices of Our"}{" "}
              <span className="block text-[#f15a0a]">
                {isParent ? "Parents Say" : "Students"}
              </span>
            </h1>
            <div
              aria-hidden="true"
              className="ml-2 mt-3 h-2 w-32 -rotate-2 rounded-[100%] border-t-[5px] border-orange-500"
            />
            <p className="mt-4 max-w-lg text-base leading-7 text-[#18264b] sm:text-lg">
              {isParent
                ? "Hear from our parents about their experience with Satyam International School — academics, student development, facilities, and overall growth."
                : "Hear from our students about their learning experience, school life, teachers, and the opportunities at Satyam International School."}
            </p>
          </div>
          <div className="relative min-h-[270px] overflow-hidden rounded-[42%_16%_20%_28%] bg-[#ff7c25] sm:min-h-[390px]">
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,250,245,.25),transparent_40%),linear-gradient(0deg,rgba(16,35,79,.15),transparent_45%)]" />
            <img
              src={
                isParent
                  ? "/img/school-community-panel-discussion.jpg"
                  : "/img/students-school-event-group.jpg"
              }
              alt={
                isParent
                  ? "School community members taking part in a discussion"
                  : "Students taking part in a school community event"
              }
              className="h-full min-h-[270px] w-full object-cover object-center mix-blend-multiply sm:min-h-[390px]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#fffaf5]/35 via-transparent to-orange-500/20" />
            <div
              aria-hidden="true"
              className="absolute -left-10 top-8 h-24 w-24 rounded-full border-[14px] border-orange-300/80"
            />
          </div>
        </section>

        <section
          aria-label={
            isParent ? "Parent review summary" : "Student review summary"
          }
          className="mt-8 grid gap-5 rounded-3xl border border-orange-200 bg-white/70 p-5 shadow-[0_10px_40px_-36px_rgba(16,35,79,.45)] lg:grid-cols-[.8fr_1.2fr] lg:items-center lg:px-8"
        >
          <div className="flex items-center gap-5 border-b border-orange-300 pb-5 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-6">
            <div className="text-5xl font-black tracking-tight sm:text-6xl">
              {average}
              <span className="text-3xl">/5</span>
            </div>
            <div>
              <div
                className="flex text-orange-500"
                aria-label={`${average} out of 5 average rating`}
              >
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={27} fill="currentColor" />
                ))}
              </div>
              <p className="mt-1 text-sm font-medium text-slate-700">
                {loading
                  ? `Loading ${role} reviews`
                  : `Based on ${reviews.length} ${role} ${reviews.length === 1 ? "review" : "reviews"}`}
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {reviewHighlights.map(({ label, Icon }) => (
              <div
                key={label}
                className="flex items-center gap-2 text-xs font-extrabold leading-4 sm:text-sm"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-orange-100 text-orange-600">
                  <Icon size={23} />
                </span>
                {label}
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8" aria-labelledby="student-reviews-heading">
          <div className="mb-5 flex items-center justify-center gap-5 sm:gap-8">
            <span
              aria-hidden="true"
              className="h-0.5 w-16 bg-orange-500 sm:w-28"
            />
            <h2
              id="student-reviews-heading"
              className="text-center text-3xl font-black tracking-tight sm:text-4xl"
            >
              {isParent ? "Parent Reviews" : "Student Reviews"}
            </h2>
            <span
              aria-hidden="true"
              className="h-0.5 w-16 bg-orange-500 sm:w-28"
            />
          </div>
          {loading ? (
            <div className="flex min-h-56 items-center justify-center gap-3 text-slate-600">
              <LoaderCircle className="animate-spin text-orange-600" /> Loading
              {role} reviews…
            </div>
          ) : reviews.length === 0 ? (
            <div className="rounded-3xl border border-orange-200 bg-white px-6 py-12 text-center">
              <MessageCircleHeart
                size={38}
                className="mx-auto text-orange-500"
              />
              <p className="mt-3 font-bold">
                {isParent ? "Parent" : "Student"} reviews will appear here after
                approval.
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {visibleReviews.map((item) => (
                  <article
                    key={item.id}
                    className="flex min-h-[285px] flex-col rounded-3xl border border-orange-200 bg-white/65 p-5 shadow-[0_12px_35px_-32px_rgba(16,35,79,.5)] sm:p-6"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        aria-hidden="true"
                        className="grid size-[68px] shrink-0 place-items-center rounded-full border-4 border-white bg-gradient-to-br from-orange-200 to-orange-50 text-xl font-black text-[#10234f] shadow"
                      >
                        {item.name
                          .trim()
                          .split(/\s+/)
                          .map((part) => part[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-black">
                          {item.name}
                        </h3>
                        {item.classStream && (
                          <p className="text-sm text-slate-700">
                            {isParent
                              ? `Parent of ${item.classStream} Student`
                              : item.classStream}
                          </p>
                        )}
                        <div
                          className="mt-1 flex text-orange-500"
                          aria-label={`${item.rating} out of 5 stars`}
                        >
                          {Array.from({ length: 5 }, (_, index) => (
                            <Star
                              key={index}
                              size={19}
                              fill={
                                index < item.rating ? "currentColor" : "none"
                              }
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-1 gap-3">
                      <span
                        aria-hidden="true"
                        className="-mt-1 text-4xl font-black leading-none text-orange-300"
                      >
                        “
                      </span>
                      <p className="whitespace-pre-wrap text-[15px] leading-6 text-[#18264b]">
                        {item.review}
                      </p>
                    </div>
                    {item.media && (
                      <div className="mt-4 overflow-hidden rounded-xl bg-slate-100">
                        {item.media.type === "video" ? (
                          <video
                            controls
                            preload="metadata"
                            src={item.media.url}
                            className="max-h-64 w-full"
                          >
                            Review video
                          </video>
                        ) : (
                          <img
                            src={item.media.url}
                            alt={`Photo shared by ${item.name}`}
                            className="max-h-64 w-full object-contain"
                          />
                        )}
                      </div>
                    )}
                  </article>
                ))}
              </div>
              <div className="mt-5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => move(-1)}
                  aria-label={`Previous ${role} reviews`}
                  className="grid size-11 place-items-center rounded-xl border-2 border-orange-500 text-orange-600 transition hover:bg-orange-50"
                >
                  <ChevronLeft />
                </button>
                <div
                  className="flex gap-2"
                  aria-label={`Review set ${start + 1} of ${reviews.length}`}
                >
                  {Array.from(
                    { length: Math.min(5, reviews.length) },
                    (_, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setStart(index)}
                        aria-label={`Show review set ${index + 1}`}
                        aria-current={start === index ? "true" : undefined}
                        className={`size-3 rounded-full ${start === index ? "bg-orange-500" : "bg-slate-300"}`}
                      />
                    ),
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => move(1)}
                  aria-label={`Next ${role} reviews`}
                  className="grid size-11 place-items-center rounded-xl border-2 border-orange-500 text-orange-600 transition hover:bg-orange-50"
                >
                  <ChevronRight />
                </button>
              </div>
            </>
          )}
        </section>

        <section className="mt-8 grid gap-5 rounded-3xl bg-gradient-to-r from-[#fff0e2] via-[#fff5eb] to-[#ffead8] p-6 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-7 sm:px-10 sm:py-7">
          <div className="hidden border-r border-orange-400 pr-7 text-orange-500 sm:block">
            <MessageCircleHeart size={70} />
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight sm:text-3xl">
              {isParent
                ? "Share Your Experience"
                : "Share Your School Experience"}
            </h2>
            <p className="mt-2 max-w-2xl leading-6 text-[#18264b]">
              {isParent
                ? "We value your feedback! Tell us about your journey with Satyam International School."
                : "Are you a SIS student? Tell us what you like about your school and help other students know more about us."}
            </p>
          </div>
          <Link
            href="/write-review"
            className="inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-orange-500 to-[#ef4f00] px-6 text-lg font-extrabold text-white shadow-sm transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10234f]"
          >
            <Heart size={21} fill="currentColor" /> Write a Review
          </Link>
        </section>

        <section
          aria-label="Student community strengths"
          className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {reviewValues.map(({ label, Icon }) => (
            <div
              key={label}
              className="flex items-center gap-4 border-orange-200 px-3 py-2 text-sm font-extrabold sm:border-r"
            >
              <Icon size={39} className="shrink-0 text-orange-500" />
              {label}
            </div>
          ))}
        </section>
      </div>
      <div
        aria-hidden="true"
        className="h-10 bg-gradient-to-r from-orange-500 via-amber-400 to-[#10234f] [clip-path:polygon(0_20%,18%_0,42%_54%,66%_82%,100%_10%,100%_100%,0_100%)]"
      />
    </div>
  );
}
