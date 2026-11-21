"use client";
import { ToastOnMessage } from "@/components/shared/ui/Toast/ToastProvider";

import { Select } from "@/components/shared/ui/Select";
import { DatePicker } from "@/components/shared/ui/DatePicker/DatePicker";
import { useState, type FormEvent } from "react";
import type { CareerApplication } from "@/features/careers/types";
import { FormField, inputClassName } from "@/components/shared/form/FormField";
import { FormErrorSummary } from "@/components/shared/form/FormErrorSummary";
import {
  careerInterviewCreateSchema,
  careerEvaluationRequestSchema,
} from "@/lib/validation/admin-careers";
import { zodFieldErrors } from "@/lib/validation/api-errors";
import { readValidationFailure } from "@/lib/validation/client-errors";

export function DetailRecords({
  title,
  records,
}: {
  title: string;
  records: unknown;
}) {
  const items = Array.isArray(records) ? records : [];
  return (
    <section className="rounded-xl bg-slate-50 p-3">
      <h3 className="font-bold">{title}</h3>
      {items.length ? (
        <ul className="mt-2 space-y-2 text-xs">
          {items.map((item, index) => (
            <li key={index} className="whitespace-pre-wrap break-all">
              {JSON.stringify(item, null, 2)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-slate-500">No records yet.</p>
      )}
    </section>
  );
}

const scoreNames = [
  "qualification",
  "experience",
  "communication",
  "subjectKnowledge",
  "overallSuitability",
] as const;

export function InterviewForm({
  application,
  onSave,
}: {
  application: CareerApplication;
  onSave: () => void;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const raw = Object.fromEntries(formData.entries());
    const parsed = careerInterviewCreateSchema.safeParse({
      ...raw,
      applicationId: application.id,
    });
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      if (first) document.getElementById(first)?.focus();
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const response = await fetch("/api/admin/careers/interviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        setErrors(failure.errors ?? {});
        setMessage(failure.message ?? "Please correct the highlighted fields.");
        return;
      }
      setMessage("Interview scheduled.");
      formElement.reset();
      onSave();
    } catch {
      setMessage(
        "Interview could not be scheduled. Check your connection and try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      noValidate
      className="grid gap-3 rounded-xl bg-orange-50 p-4 sm:grid-cols-2"
      onSubmit={submit}
    >
      <h3 className="font-bold sm:col-span-2">
        Schedule interview / demo class
      </h3>
      <FormErrorSummary
        errors={Object.entries(errors).map(([id, error]) => ({
          id,
          label: id,
          message: error,
        }))}
      />
      <FormField label="Date" htmlFor="date" required error={errors.date}>
        <DatePicker
          id="date"
          name="date"
          type="date"
          className={inputClassName}
        />
      </FormField>
      <FormField label="Time" htmlFor="time" required error={errors.time}>
        <input id="time" name="time" type="time" className={inputClassName} />
      </FormField>
      <FormField label="Mode" htmlFor="mode" required error={errors.mode}>
        <Select id="mode" name="mode" className={inputClassName}>
          <option value="offline">In person</option>
          <option value="online">Online</option>
        </Select>
      </FormField>
      <FormField label="Type" htmlFor="type" required error={errors.type}>
        <Select id="type" name="type" className={inputClassName}>
          <option value="interview">Interview</option>
          <option value="demo">Demo class</option>
        </Select>
      </FormField>
      <FormField label="Venue" htmlFor="venue" error={errors.venue}>
        <input id="venue" name="venue" className={inputClassName} />
      </FormField>
      <FormField
        label="Meeting link"
        htmlFor="meetingLink"
        error={errors.meetingLink}
      >
        <input id="meetingLink" name="meetingLink" className={inputClassName} />
      </FormField>
      <FormField
        label="Instructions"
        htmlFor="instructions"
        error={errors.instructions}
      >
        <textarea
          id="instructions"
          name="instructions"
          className={inputClassName}
        />
      </FormField>
      <ToastOnMessage message={message} variant="info" />
      <button
        disabled={saving}
        className="rounded-lg bg-[#142456] px-3 py-2 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2"
      >
        {saving ? "Saving…" : "Schedule and notify applicant"}
      </button>
    </form>
  );
}

export function EvaluationForm({ applicationId }: { applicationId: string }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const rawScores = Object.fromEntries(
      scoreNames.map((name) => [name, Number(formData.get(name))]),
    );
    const parsed = careerEvaluationRequestSchema.safeParse({
      applicationId,
      scores: rawScores,
      comments: formData.get("comments") ?? "",
    });
    if (!parsed.success) {
      const nextErrors = zodFieldErrors(parsed.error);
      setErrors(nextErrors);
      const first = Object.keys(nextErrors)[0];
      if (first)
        document
          .querySelector<HTMLElement>(`[name="${first.split(".").at(-1)}"]`)
          ?.focus();
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const response = await fetch("/api/admin/careers/evaluations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      if (!response.ok) {
        const failure = await readValidationFailure(response);
        setErrors(failure.errors ?? {});
        setMessage(failure.message ?? "Please correct the highlighted fields.");
        return;
      }
      formElement.reset();
      setMessage("Evaluation saved.");
    } catch {
      setMessage(
        "Evaluation could not be saved. Check your connection and try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form noValidate className="rounded-xl border p-4" onSubmit={submit}>
      <h3 className="font-bold">Recruitment evaluation (0–5)</h3>
      <FormErrorSummary
        errors={Object.entries(errors).map(([id, error]) => ({
          id: id.replace("scores.", ""),
          label: id.replace("scores.", ""),
          message: error,
        }))}
      />
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {scoreNames.map((name) => (
          <FormField
            key={name}
            label={name}
            htmlFor={name}
            required
            error={errors[`scores.${name}`]}
            labelClassName="text-xs capitalize"
          >
            <input
              id={name}
              name={name}
              type="number"
              min="0"
              max="5"
              step="0.1"
              className={inputClassName}
            />
          </FormField>
        ))}
      </div>
      <FormField
        label="Evaluator comments (private)"
        htmlFor="comments"
        error={errors.comments}
      >
        <textarea id="comments" name="comments" className={inputClassName} />
      </FormField>
      <ToastOnMessage message={message} variant="info" />
      <button
        disabled={saving}
        className="mt-2 rounded-lg border px-3 py-2 text-sm font-bold disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save evaluation"}
      </button>
    </form>
  );
}
