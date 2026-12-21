"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Turnstile } from "@marsidev/react-turnstile";
import {
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  LoaderCircle,
  MessageCircleHeart,
  ShieldCheck,
  Star,
  Video,
} from "lucide-react";

type Role = "parent" | "student";
type Review = {
  id: string;
  name: string;
  role: Role;
  classStream: string;
  rating: number;
  review: string;
  media: { type: "image" | "video"; url: string } | null;
};

export function ReviewExperience({
  initialRole = "parent",
  view = "submit",
}: {
  initialRole?: Role;
  view?: "submit" | "reviews";
}) {
  const [role, setRole] = useState<Role>(initialRole);
  const [rating, setRating] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [token, setToken] = useState("");
  const [widgetKey, setWidgetKey] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
  const [reviewText, setReviewText] = useState("");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const preview = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file],
  );

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  useEffect(() => {
    let active = true;
    fetch("/api/reviews", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data.reviews as Review[];
      })
      .then((items) => {
        if (active) setReviews(items);
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setLoadingReviews(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!rating) {
      setError("Choose a star rating for your review.");
      return;
    }
    if (!token) {
      setError("Complete the security check before submitting.");
      return;
    }
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    formData.set("role", role);
    formData.set("rating", String(rating));
    formData.set("turnstileToken", token);
    setSending(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Your review could not be submitted.");
      setNotice(
        data.message ||
          "Thank you. Your review is waiting for school approval.",
      );
      formElement.reset();
      setRating(0);
      setReviewText("");
      setFile(null);
      setToken("");
      setWidgetKey((key) => key + 1);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Your review could not be submitted.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {view === "submit" && (
        <section
          id="write-review"
          className="mx-auto grid max-w-[1440px] gap-6 px-4 py-8 sm:px-8 lg:grid-cols-[.82fr_1.18fr] lg:px-10 lg:py-10"
        >
          <div className="relative flex min-h-[620px] flex-col justify-between overflow-hidden rounded-[2rem] bg-[#10234f] p-6 text-white shadow-[0_24px_60px_-38px_rgba(16,35,79,.75)] sm:p-9 lg:p-10">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-14 size-64 rounded-full border-[26px] border-orange-400/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-20 size-72 rounded-full bg-gradient-to-tr from-orange-500/30 to-transparent"
            />
            <div className="relative">
              <p className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-sm font-extrabold text-white shadow-sm">
                <Star size={17} fill="currentColor" /> Share Your Experience
              </p>
              <h2 className="mt-6 text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl">
                Write a Review
                <br />
                Help Us <span className="text-orange-400">Grow</span>
              </h2>
              <div
                aria-hidden="true"
                className="mt-2 h-2 w-36 -rotate-2 rounded-[100%] border-t-[5px] border-orange-400"
              />
              <p className="mt-6 max-w-lg text-base leading-7 text-white/85 sm:text-lg">
                Tell us what you think about Satyam International School. Your
                feedback helps us improve and create a better learning
                environment for everyone.
              </p>
              <div className="mt-7 flex items-center gap-2 border-y border-white/15 py-4 text-amber-400">
                {[1, 2, 3, 4, 5].map((value) => (
                  <Star key={value} size={29} fill="currentColor" />
                ))}
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center text-sm font-semibold">
                {[
                  {
                    icon: <MessageCircleHeart size={31} />,
                    label: (
                      <>
                        Your Voice
                        <br />
                        Matters
                      </>
                    ),
                  },
                  {
                    icon: <ShieldCheck size={31} />,
                    label: (
                      <>
                        Help Us
                        <br />
                        Improve
                      </>
                    ),
                  },
                  {
                    icon: <Star size={31} />,
                    label: (
                      <>
                        Build a<br />
                        Better School
                      </>
                    ),
                  },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-white/20 bg-white/5 px-2 py-4 text-orange-300"
                  >
                    <span className="mx-auto mb-2 grid size-11 place-items-center">
                      {item.icon}
                    </span>
                    <span className="text-white">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative mt-8 space-y-4 border-t border-white/15 pt-6 text-sm leading-6 text-white/80">
              <p className="flex gap-3">
                <ShieldCheck size={20} className="shrink-0 text-orange-300" />{" "}
                Reviews and uploaded media stay private until an administrator
                approves them.
              </p>
              <p className="flex gap-3">
                <MessageCircleHeart
                  size={20}
                  className="shrink-0 text-orange-300"
                />{" "}
                We may contact you about your submission if you provide an
                email.
              </p>
            </div>
          </div>

          <form
            onSubmit={submit}
            className="rounded-[2rem] border border-orange-200/80 bg-white/95 p-5 shadow-[0_24px_60px_-38px_rgba(16,35,79,.45)] sm:p-7 lg:p-8"
          >
            <div
              className="mb-6 flex rounded-full bg-[#fff0e3] p-1.5"
              role="tablist"
              aria-label="Review author type"
            >
              {(["parent", "student"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={role === item}
                  onClick={() => setRole(item)}
                  className={`min-h-12 flex-1 rounded-full text-sm font-extrabold capitalize transition sm:text-base ${role === item ? "bg-gradient-to-r from-orange-600 to-[#ed4d00] text-white shadow-md" : "text-[#142456] hover:bg-white"}`}
                >
                  {item} Review
                </button>
              ))}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold">
                {role === "parent" ? "Parent Name" : "Student Name"}{" "}
                <span className="text-red-600">*</span>
                <input
                  name="name"
                  required
                  minLength={2}
                  maxLength={80}
                  autoComplete="name"
                  className="mt-2 min-h-12 w-full rounded-xl border border-[#cbd8ec] bg-white px-4 font-normal outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  placeholder={role === "parent" ? "Your name" : "Your name"}
                />
              </label>
              {role === "student" ? (
                <label className="text-sm font-bold">
                  Class and stream{" "}
                  <span className="font-normal text-slate-500">(optional)</span>
                  <input
                    name="classStream"
                    maxLength={60}
                    className="mt-2 min-h-12 w-full rounded-xl border border-[#cbd8ec] bg-white px-4 font-normal outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    placeholder="e.g. Class XI · Science"
                  />
                </label>
              ) : (
                <label className="text-sm font-bold">
                  Parent of student{" "}
                  <span className="font-normal text-slate-500">(optional)</span>
                  <input
                    name="classStream"
                    maxLength={60}
                    className="mt-2 min-h-12 w-full rounded-xl border border-[#cbd8ec] bg-white px-4 font-normal outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                    placeholder="Class or section (no student name)"
                  />
                </label>
              )}
              <label className="text-sm font-bold sm:col-span-2">
                Email for follow-up{" "}
                <span className="font-normal text-slate-500">
                  (optional; never displayed)
                </span>
                <input
                  name="email"
                  type="email"
                  maxLength={254}
                  autoComplete="email"
                  className="mt-2 min-h-12 w-full rounded-xl border border-[#cbd8ec] bg-white px-4 font-normal outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                  placeholder="you@example.com"
                />
              </label>
            </div>

            <fieldset className="mt-5">
              <legend className="text-sm font-extrabold">
                Your Rating <span className="text-red-600">*</span>
              </legend>
              <div className="mt-2 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`${value} star${value > 1 ? "s" : ""}`}
                    aria-pressed={rating === value}
                    className="rounded-md p-1 text-orange-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-orange-600"
                  >
                    <Star
                      size={34}
                      fill={value <= rating ? "currentColor" : "none"}
                    />
                  </button>
                ))}
                <span className="ml-2 text-sm font-medium text-slate-600">
                  {rating ? `${rating} out of 5` : "Select a rating"}
                </span>
              </div>
            </fieldset>

            <label className="mt-5 block text-sm font-bold">
              Your Review <span className="text-red-600">*</span>
              <textarea
                name="review"
                required
                minLength={20}
                maxLength={1200}
                rows={5}
                className="mt-2 w-full resize-y rounded-xl border border-[#cbd8ec] px-4 py-3 font-normal leading-6 outline-none placeholder:text-slate-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                placeholder="Share your experience, suggestions or feedback…"
                value={reviewText}
                onChange={(event) => setReviewText(event.target.value)}
              />
              <span className="mt-1 flex justify-between gap-3 font-normal text-slate-500">
                <span>
                  20 to 1,200 characters. Please do not include private details.
                </span>
                <span aria-live="polite">{reviewText.length}/1200</span>
              </span>
            </label>

            <div className="mt-5">
              <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-orange-300 bg-orange-50/50 p-4 hover:bg-orange-50">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-orange-600">
                  {file?.type.startsWith("video/") ? (
                    <Video size={23} />
                  ) : (
                    <ImagePlus size={23} />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block text-sm">
                    Add an optional photo or video
                  </strong>
                  <span className="mt-1 block text-xs leading-5 text-slate-600">
                    JPG, PNG or WEBP up to 5 MB; MP4 or WEBM up to 30 MB.
                  </span>
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  name="media"
                  accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                  className="sr-only"
                  onChange={(event) => {
                    const next = event.target.files?.[0] ?? null;
                    setFile(next);
                    if (
                      next &&
                      next.size >
                        (next.type.startsWith("video/") ? 30 : 5) * 1024 * 1024
                    ) {
                      setError(
                        "The selected media exceeds its file size limit.",
                      );
                      setFile(null);
                      event.target.value = "";
                    } else setError("");
                  }}
                />
              </label>
              {file && (
                <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  {file.type.startsWith("video/") ? (
                    <video
                      src={preview}
                      controls
                      className="max-h-64 w-full rounded-lg"
                    />
                  ) : (
                    <img
                      src={preview}
                      alt="Review media preview"
                      className="max-h-64 w-full rounded-lg object-contain"
                    />
                  )}
                  <p className="mt-2 text-xs text-slate-600">
                    {file.name} · {(file.size / (1024 * 1024)).toFixed(1)} MB{" "}
                    <button
                      type="button"
                      className="ml-2 font-bold text-red-700 underline"
                      onClick={() => {
                        setFile(null);
                        if (fileInputRef.current)
                          fileInputRef.current.value = "";
                      }}
                    >
                      Remove
                    </button>
                  </p>
                </div>
              )}
            </div>

            <label className="mt-5 flex items-start gap-3 text-sm leading-6 text-slate-700">
              <input
                type="checkbox"
                name="consent"
                value="true"
                required
                className="mt-1 size-4 accent-orange-600"
              />
              <span>
                I confirm I am the author of this review (or the parent/guardian
                submitting it), and agree that the school may review it and
                publish the submitted name, rating, review and media only after
                approval.{" "}
                <Link
                  href="/privacy-policy"
                  className="font-bold text-orange-800 underline"
                >
                  Privacy Policy
                </Link>
                .
              </span>
            </label>
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[10000px] h-px w-px"
            />
            <div className="mt-5">
              <Turnstile
                key={widgetKey}
                siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""}
                onSuccess={(value) => setToken(value)}
                onExpire={() => setToken("")}
                onError={() => {
                  setToken("");
                  setError(
                    "The security check could not load. Refresh the page and try again.",
                  );
                }}
              />
            </div>
            <ToastOnMessage message={error} variant="error" />
            <ToastOnMessage message={notice} variant="success" />
            <button
              type="submit"
              disabled={sending}
              className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-[#ed4d00] px-6 text-base font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(237,77,0,.8)] transition hover:brightness-95 disabled:cursor-wait disabled:opacity-60 sm:text-lg"
            >
              {sending ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" /> Sending
                  for approval…
                </>
              ) : (
                <>
                  Submit review <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </section>
      )}

      {view === "reviews" && (
        <section id="community-reviews" className="min-h-[60vh] bg-[#fffaf6]">
          <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10 lg:py-14">
            {loadingReviews ? (
              <div className="mt-8 flex items-center justify-center gap-2 text-slate-600">
                <LoaderCircle size={20} className="animate-spin" /> Loading
                approved reviews…
              </div>
            ) : reviews.filter((item) => item.role === initialRole).length ===
              0 ? (
              <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-dashed border-orange-300 bg-white p-8 text-center">
                <p className="text-sm font-semibold text-slate-600">
                  No {initialRole} reviews have been published yet.
                </p>
              </div>
            ) : (
              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {reviews
                  .filter((item) => item.role === initialRole)
                  .map((item) => (
                    <article
                      key={item.id}
                      className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:p-6"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-extrabold">{item.name}</h3>
                          <span className="mt-1 inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-bold capitalize text-orange-800">
                            {item.role}
                            {item.role === "student" && item.classStream
                              ? ` · ${item.classStream}`
                              : ""}
                          </span>
                        </div>
                        <div
                          className="flex gap-0.5"
                          aria-label={`${item.rating} out of 5 stars`}
                        >
                          {Array.from({ length: 5 }, (_, i) => (
                            <Star
                              key={i}
                              size={16}
                              fill={i < item.rating ? "currentColor" : "none"}
                              className={
                                i < item.rating
                                  ? "text-orange-500"
                                  : "text-slate-300"
                              }
                            />
                          ))}
                        </div>
                      </div>
                      <p className="mt-4 whitespace-pre-wrap leading-7 text-slate-700">
                        {item.review}
                      </p>
                      {item.media && (
                        <div className="mt-4 overflow-hidden rounded-xl bg-slate-950">
                          {item.media.type === "video" ? (
                            <video
                              controls
                              preload="metadata"
                              src={item.media.url}
                              className="max-h-96 w-full"
                            >
                              Review video
                            </video>
                          ) : (
                            <img
                              src={item.media.url}
                              alt={`Photo shared by ${item.name}`}
                              className="max-h-96 w-full object-contain"
                            />
                          )}
                        </div>
                      )}
                    </article>
                  ))}
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
