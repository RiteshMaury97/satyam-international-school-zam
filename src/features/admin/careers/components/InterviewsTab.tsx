"use client";

import { Button } from "@/components/shared/ui/Button";
import { useEffect, useState } from "react";

type Interview = {
  id: string;
  applicationId: string;
  date: string;
  time: string;
  mode: string;
  venue: string;
  meetingLink: string;
  instructions: string;
  feedback?: string;
  result?: string;
  type?: string;
};
export function InterviewsTab() {
  const [items, setItems] = useState<Interview[]>([]);
  const [error, setError] = useState("");
  async function load() {
    const response = await fetch("/api/admin/careers/interviews");
    const data = (await response.json()) as {
      interviews?: Interview[];
      error?: string;
    };
    if (!response.ok) throw new Error(data.error);
    setItems(data.interviews ?? []);
  }
  useEffect(() => {
    void load().catch((cause: unknown) =>
      setError(
        cause instanceof Error ? cause.message : "Interviews unavailable.",
      ),
    );
  }, []);
  async function save(id: string, field: "feedback" | "result", value: string) {
    const response = await fetch(`/api/admin/careers/interviews/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) setError(data.error || "Interview could not be updated.");
    else await load();
  }
  return (
    <section className="space-y-4">
      <header>
        <h2 className="text-xl font-bold">Interviews and demo classes</h2>
        <p className="text-sm text-slate-600">
          Scheduled meetings, applicant instructions and private evaluation
          outcomes.
        </p>
      </header>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">
          {error}
        </p>
      )}
      {items.map((item) => (
        <article
          key={item.id}
          className="grid gap-4 rounded-xl border bg-white p-5 md:grid-cols-[1fr_1fr]"
        >
          <div>
            <p className="font-bold">
              {item.type === "demo" ? "Demo class" : "Interview"} · {item.date}{" "}
              at {item.time}
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Application: {item.applicationId} · {item.mode}
            </p>
            {item.venue && <p className="text-sm">Venue: {item.venue}</p>}
            {item.meetingLink && (
              <a
                className="text-sm text-orange-700 underline"
                href={item.meetingLink}
                rel="noreferrer"
              >
                Meeting link
              </a>
            )}
            {item.instructions && (
              <p className="mt-2 text-sm">{item.instructions}</p>
            )}
          </div>
          <div className="grid gap-2">
            <label className="text-xs font-semibold">
              Internal feedback
              <textarea
                defaultValue={item.feedback || ""}
                id={`feedback-${item.id}`}
                maxLength={5000}
                aria-label={`Internal feedback for ${item.applicationId}`}
                className="mt-1 w-full rounded-lg border p-2"
                rows={2}
              />
            </label>
            <label className="text-xs font-semibold">
              Result
              <textarea
                defaultValue={item.result || ""}
                id={`result-${item.id}`}
                maxLength={1000}
                aria-label={`Interview result for ${item.applicationId}`}
                className="mt-1 w-full rounded-lg border p-2"
                rows={2}
              />
            </label>
            <div className="flex gap-2">
              <Button variant="custom"
                onClick={() => {
                  const el = document.getElementById(
                    `feedback-${item.id}`,
                  ) as HTMLTextAreaElement | null;
                  if (el) void save(item.id, "feedback", el.value);
                }}
                className="rounded-lg border px-3 py-2 text-xs font-bold"
              >
                Save feedback
              </Button>
              <Button variant="custom"
                onClick={() => {
                  const el = document.getElementById(
                    `result-${item.id}`,
                  ) as HTMLTextAreaElement | null;
                  if (el) void save(item.id, "result", el.value);
                }}
                className="rounded-lg border px-3 py-2 text-xs font-bold"
              >
                Save result
              </Button>
            </div>
          </div>
        </article>
      ))}
      {items.length === 0 && !error && (
        <p className="rounded-xl border border-dashed p-8 text-center text-slate-500">
          No interviews have been scheduled.
        </p>
      )}
    </section>
  );
}
