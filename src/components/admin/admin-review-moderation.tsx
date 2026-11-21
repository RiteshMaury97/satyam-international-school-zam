"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, LoaderCircle, Star, X } from "lucide-react";
import { formatSchoolDateTime } from "@/lib/format/date";

type Review = {
  id: string;
  role: "parent" | "student";
  name: string;
  email: string;
  classStream: string;
  rating: number;
  review: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  consentRecordedAt: string;
  consentGranted: boolean;
  media: {
    type: "image" | "video";
    url: string;
    name: string;
    size: number;
  } | null;
};

export function AdminReviewModeration({
  canModerate,
}: {
  canModerate: boolean;
}) {
  const [status, setStatus] = useState<Review["status"]>("pending");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/reviews?status=${status}`, {
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Reviews could not be loaded.");
      setReviews(data.reviews as Review[]);
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Reviews could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    void load();
  }, [load]);

  async function update(review: Review, nextStatus: Review["status"]) {
    setBusyId(review.id);
    setError("");
    try {
      const response = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: review.id, status: nextStatus }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Review status could not be updated.");
      await load();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Review status could not be updated.",
      );
    } finally {
      setBusyId("");
    }
  }

  return (
    <main className="min-h-screen bg-[#f5f7fb] px-4 py-8 text-[#142456] sm:px-7 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="rounded-3xl bg-gradient-to-r from-[#10234f] to-[#1b3975] p-6 text-white shadow-lg sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-orange-300">
            Website content
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            Parent &amp; Student Reviews
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-white/80">
            Review names, ratings, written feedback and optional media. Only
            approved reviews are returned to the public website.
          </p>
        </header>

        <div
          className="mt-6 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Review status"
        >
          {(["pending", "approved", "rejected"] as const).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              aria-selected={status === item}
              onClick={() => setStatus(item)}
              className={`min-h-10 rounded-full px-5 text-sm font-bold capitalize ${status === item ? "bg-orange-600 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-orange-50"}`}
            >
              {item}
            </button>
          ))}
        </div>
        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800"
          >
            {error}
          </p>
        )}
        {loading ? (
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-8 text-slate-600">
            <LoaderCircle className="animate-spin" size={20} /> Loading review
            submissions…
          </div>
        ) : reviews.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
            There are no {status} reviews.
          </div>
        ) : (
          <div className="mt-6 grid gap-5">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-extrabold">{review.name}</h2>
                      <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold capitalize text-orange-800">
                        {review.role}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {review.classStream
                        ? `${review.role === "student" ? "Student" : "Parent of"} ${review.classStream}`
                        : ""}
                      {review.email ? ` · ${review.email}` : ""}
                      {review.createdAt
                        ? ` · Submitted ${formatSchoolDateTime(review.createdAt)}`
                        : ""}
                    </p>
                    <div
                      className="mt-2 flex gap-0.5"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          size={17}
                          fill={i < review.rating ? "currentColor" : "none"}
                          className={
                            i < review.rating
                              ? "text-orange-500"
                              : "text-slate-300"
                          }
                        />
                      ))}
                    </div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-slate-700">
                    {review.status}
                  </span>
                </div>
                <p className="whitespace-pre-wrap py-5 leading-7 text-slate-700">
                  {review.review}
                </p>
                <p className="mb-4 text-xs font-medium text-slate-500">
                  Publication consent:{" "}
                  {review.consentGranted ? "granted" : "not recorded"}
                  {review.consentRecordedAt
                    ? ` · ${formatSchoolDateTime(review.consentRecordedAt)}`
                    : ""}
                  .
                </p>
                {review.media && (
                  <div className="mb-5 max-w-xl overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                    {review.media.type === "video" ? (
                      <video
                        controls
                        preload="metadata"
                        className="max-h-[420px] w-full"
                        src={review.media.url}
                      >
                        Video preview
                      </video>
                    ) : (
                      <img
                        src={review.media.url}
                        alt={`Media supplied with ${review.name}'s review`}
                        className="max-h-[420px] w-full object-contain"
                      />
                    )}
                  </div>
                )}
                {canModerate && (
                  <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                    {review.status !== "approved" && (
                      <button
                        disabled={busyId === review.id}
                        onClick={() => void update(review, "approved")}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 font-bold text-white disabled:opacity-60"
                      >
                        <Check size={17} /> Approve and publish
                      </button>
                    )}
                    {review.status !== "rejected" && (
                      <button
                        disabled={busyId === review.id}
                        onClick={() => void update(review, "rejected")}
                        className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-300 px-4 font-bold text-red-800 hover:bg-red-50 disabled:opacity-60"
                      >
                        <X size={17} /> Reject
                      </button>
                    )}
                    {review.status !== "pending" && (
                      <button
                        disabled={busyId === review.id}
                        onClick={() => void update(review, "pending")}
                        className="min-h-10 rounded-lg border border-slate-300 px-4 font-bold text-slate-700 disabled:opacity-60"
                      >
                        Return to pending
                      </button>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
