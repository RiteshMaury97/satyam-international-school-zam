"use client";
import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { useState } from "react";
import { formatSchoolDateTime } from "@/lib/format/date";
import type { CareerApplication, CareerStatus } from "@/features/careers/types";
import {
  DetailRecords,
  EvaluationForm,
  InterviewForm,
} from "./ApplicantRecruitmentTools";

const statuses: CareerStatus[] = [
  "submitted",
  "under_review",
  "shortlisted",
  "interview_scheduled",
  "demo_scheduled",
  "on_hold",
  "selected",
  "rejected",
];
export function ApplicantProfile({
  application,
  onRefresh,
  canManage = true,
}: {
  application: CareerApplication;
  onRefresh: () => void;
  canManage?: boolean;
}) {
  const [detail, setDetail] = useState<Record<string, unknown> | null>(null);
  const applicant = application.applicant;
  const docs = application.documents || [];
  async function update(data: Record<string, unknown>) {
    if (!canManage) return;
    const r = await fetch(`/api/admin/careers/applications/${application.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!r.ok) throw new Error("Update failed.");
    onRefresh();
  }
  return (
    <details
      className="rounded-xl border border-slate-200 bg-white"
      onToggle={(event) => {
        if (event.currentTarget.open && !detail)
          void fetch(`/api/admin/careers/applications/${application.id}`)
            .then((r) => r.json())
            .then((data: { application?: Record<string, unknown> }) =>
              setDetail(data.application || null),
            );
      }}
    >
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 p-4">
        <span>
          <strong>{String(applicant.fullName || "Applicant")}</strong>
          <span className="ml-2 text-sm text-slate-500">
            {application.applicationId} Â· {application.jobTitle}
          </span>
        </span>
        <span className="text-xs font-bold uppercase text-orange-700">
          {application.status.replaceAll("_", " ")}
        </span>
      </summary>
      <div className="space-y-5 border-t p-4">
        <div className="flex flex-wrap items-center gap-3">
          {canManage && (
            <Select
              aria-label="Application status"
              defaultValue={application.status}
              onChange={(e) => void update({ status: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm"
            >
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s.replaceAll("_", " ")}
                </option>
              ))}
            </Select>
          )}
          <span className="text-xs text-slate-500">
            Received {formatSchoolDateTime(application.submittedAt)}
          </span>
          <button
            onClick={() => window.print()}
            className="rounded-lg border px-3 py-2 text-sm"
          >
            Print
          </button>
        </div>
        <section>
          <h3 className="font-bold">Applicant details</h3>
          <dl className="mt-2 grid gap-2 sm:grid-cols-2">
            {Object.entries(applicant)
              .filter(([key]) => !["turnstileToken", "website"].includes(key))
              .map(([key, value]) => (
                <div key={key} className="rounded-lg bg-slate-50 p-3">
                  <dt className="text-xs font-semibold capitalize text-slate-500">
                    {key.replaceAll(/([A-Z])/g, " $1")}
                  </dt>
                  <dd className="mt-1 whitespace-pre-wrap break-words text-sm">
                    {typeof value === "object"
                      ? JSON.stringify(value)
                      : String(value ?? "â€”")}
                  </dd>
                </div>
              ))}
          </dl>
        </section>
        <section>
          <h3 className="font-bold">Private application documents</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {docs.map((doc) => (
              <li key={doc.id}>
                <a
                  className="rounded-lg border px-3 py-2 text-sm font-semibold text-orange-800"
                  href={`/api/admin/careers/applications/${application.id}/documents/${doc.id}`}
                >
                  {doc.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3 className="font-bold">Status history</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {application.statusHistory?.map((item, index) => (
              <li key={`${item.changedAt}-${index}`}>
                {item.status.replaceAll("_", " ")} Â·{" "}
                {formatSchoolDateTime(item.changedAt)} Â· {item.by}
              </li>
            ))}
          </ul>
        </section>
        <section className="grid gap-4 sm:grid-cols-2">
          <DetailRecords
            title="Interviews and demo classes"
            records={detail?.interviews}
          />
          <DetailRecords
            title="Private evaluation scores"
            records={detail?.evaluations}
          />
          <DetailRecords
            title="Email delivery history"
            records={detail?.emailLogs}
          />
        </section>
        {canManage && (
          <FieldLabel className="block text-sm font-semibold">
            Private recruitment notes
            <textarea
              defaultValue={application.notes || ""}
              id={`note-${application.id}`}
              rows={3}
              className="mt-2 w-full rounded-lg border p-3"
            />
          </FieldLabel>
        )}
        {canManage && (
          <button
            onClick={() => {
              const node = document.getElementById(
                `note-${application.id}`,
              ) as HTMLTextAreaElement | null;
              if (node) void update({ notes: node.value });
            }}
            className="rounded-lg border px-3 py-2 text-sm font-bold"
          >
            Save internal note
          </button>
        )}
        {canManage && (
          <InterviewForm application={application} onSave={onRefresh} />
        )}
        {canManage && <EvaluationForm applicationId={application.id} />}
      </div>
    </details>
  );
}
