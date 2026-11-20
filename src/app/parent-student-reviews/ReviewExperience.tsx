"use client";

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
}: {
  initialRole?: Role;
}) {
  const [role, setRole] = useState<Role>(initialRole);
  const [rating, setRating] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [token, setToken] = useState("");
  const [widgetKey, setWidgetKey] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [sending, setSending] = useState(false);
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
      <section className="border-b border-orange-100 bg-white/70">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 sm:px-8 lg:grid-cols-3 lg:px-10">
          {[
            "Learning and academics",
            "Teachers and student support",
            "Facilities and school life",
          ].map((label, index) => (
            <article
              key={label}
              className="rounded-2xl border border-orange-100 bg-white p-5"
            >
              <span className="text-xs font-extrabold uppercase tracking-[.15em] text-orange-700">
                0{index + 1}
              </span>
              <h2 className="mt-2 text-lg font-extrabold">{label}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Share specific experiences that could help the school community
                understand what is working well.
              </p>
            </article>
          ))}
        </div>
      </section>

      <section
        id="write-review"
        className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 lg:grid-cols-[.85fr_1.15fr] lg:px-10 lg:py-16"
      >
        <div className="rounded-3xl bg-[#10234f] p-6 text-white sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-orange-300">
            Your voice matters
          </p>
          <h2 className="mt-3 text-3xl font-black">Write a review</h2>
          <p className="mt-3 leading-7 text-white/80">
            Tell us what you value about Satyam International School. Honest,
            respectful feedback helps students, parents and the school
            community.
          </p>
          <div className="mt-7 space-y-4 border-t border-white/15 pt-6 text-sm leading-6 text-white/80">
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
              We may contact you about your submission if you provide an email.
            </p>
          </div>
        </div>

        <form
          onSubmit={submit}
          className="rounded-3xl border border-orange-100 bg-white p-5 shadow-sm sm:p-8"
        >
          <div
            className="mb-6 flex rounded-full bg-[#fff4eb] p-1"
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
                className={`min-h-11 flex-1 rounded-full text-sm font-extrabold capitalize transition ${role === item ? "bg-orange-600 text-white shadow-sm" : "text-[#142456] hover:bg-white"}`}
              >
                {item} Review
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-bold">
              {role === "parent" ? "Parent name" : "Student name"}
              <input
                name="name"
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-4 font-normal outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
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
                  className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-4 font-normal outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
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
                  className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-4 font-normal outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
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
                className="mt-2 min-h-12 w-full rounded-xl border border-slate-300 px-4 font-normal outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                placeholder="you@example.com"
              />
            </label>
          </div>

          <fieldset className="mt-5">
            <legend className="text-sm font-bold">Your rating</legend>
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
                    size={30}
                    fill={value <= rating ? "currentColor" : "none"}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm text-slate-500">
                {rating ? `${rating} out of 5` : "Select a rating"}
              </span>
            </div>
          </fieldset>

          <label className="mt-5 block text-sm font-bold">
            Written review
            <textarea
              name="review"
              required
              minLength={20}
              maxLength={1200}
              rows={5}
              className="mt-2 w-full resize-y rounded-xl border border-slate-300 px-4 py-3 font-normal leading-6 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              placeholder="What has your experience at SIS been like?"
            />
            <span className="mt-1 block font-normal text-slate-500">
              20 to 1,200 characters. Please do not include phone numbers or
              private details.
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
                    setError("The selected media exceeds its file size limit.");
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
                      if (fileInputRef.current) fileInputRef.current.value = "";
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
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800"
            >
              {error}
            </p>
          )}
          {notice && (
            <p
              role="status"
              className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-900"
            >
              <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
              {notice}
            </p>
          )}
          <button
            type="submit"
            disabled={sending}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-orange-600 px-6 font-extrabold text-white transition hover:bg-orange-700 disabled:cursor-wait disabled:opacity-60"
          >
            {sending ? (
              <>
                <LoaderCircle size={18} className="animate-spin" /> Sending for
                approval…
              </>
            ) : (
              <>
                Submit review <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      </section>

      <section
        id="community-reviews"
        className="border-y border-orange-100 bg-[#fff5ec]"
      >
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-700">
              Community voices
            </p>
            <h2 className="mt-2 text-3xl font-black">Approved reviews</h2>
            <p className="mt-3 leading-7 text-slate-600">
              Parent and student submissions appear here only after an
              administrator approves them.
            </p>
          </div>
          {loadingReviews ? (
            <div className="mt-8 flex items-center justify-center gap-2 text-slate-600">
              <LoaderCircle size={20} className="animate-spin" /> Loading
              approved reviews…
            </div>
          ) : reviews.length === 0 ? (
            <div className="mx-auto mt-8 max-w-3xl rounded-3xl border border-dashed border-orange-300 bg-white p-8 text-center">
              <MessageCircleHeart
                size={32}
                className="mx-auto text-orange-600"
              />
              <h3 className="mt-3 font-extrabold">
                Be the first to share your experience
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Approved parent and student reviews will be shown here. Pending
                submissions remain private.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {reviews.map((item) => (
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
    </>
  );
}
