"use client";

import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/shared/ui/Select";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shared/ui/DataTable/Table";
import { EmptyState } from "@/components/shared/ui/EmptyState";
import { LoadingRows } from "@/components/shared/ui/Skeleton";
import { StatusBadge } from "@/components/shared/ui/StatusBadge";
import { formatSchoolDate } from "@/lib/format/date";
import { readValidationFailure } from "@/lib/validation/client-errors";
import { ADMIN_NAVIGATION } from "@/config/admin-navigation";
import { Attachment, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from "@/components/ui/attachment";

export type Tab = (typeof ADMIN_NAVIGATION)[number]["id"];
export type RecordData = Record<string, unknown>;
export type Submission = RecordData & {
  id: string;
  status: "new" | "contacted" | "escalated" | "closed";
  submissionType: string;
  createdAt: string;
};

export type DashboardData = {
  counts: {
    admissions: number;
    enquiries: number;
    parentComplaints: number;
    studentComplaints: number;
    privacyRequests: number;
    total: number;
    new: number;
    contacted: number;
    closed: number;
  };
  byType: Record<
    string,
    { total: number; new: number; contacted: number; closed: number }
  >;
  latest: Submission[];
};

export const tabs = ADMIN_NAVIGATION;

export const pageLabels: Record<string, string> = {
  "about-school": "About School",
  "directors-desk": "Director's Desk",
  "general-instruction": "General Instruction",
  "principal-desk": "Principal Desk",
  "special-features": "Special Features",
  "admission-procedure": "Admission Procedure",
  "academic-system": "Academic System",
  "co-curricular-activities": "Co-Curricular Activities",
  "mode-of-admission": "Mode of Admission",
  "school-uniform": "School Uniform",
};

export function pageContentTemplate(slug: string): RecordData {
  if (slug === "admission-procedure")
    return {
      admissionDates: "{{Dates to be confirmed by the school}}",
      eligibilityByClass:
        "{{Class wise eligibility to be confirmed by the school}}",
      steps: [
        {
          title: "{{Admission step to be confirmed}}",
          description: "{{Details to be confirmed by the school}}",
        },
      ],
      documents: ["{{Required documents to be confirmed by the school}}"],
    };
  if (slug === "mode-of-admission")
    return {
      eligibility: [
        {
          title: "{{Eligibility to be confirmed}}",
          description: "{{Class wise criteria to be confirmed by the school}}",
        },
      ],
      process: [
        {
          title: "{{Admission process to be confirmed}}",
          description: "{{Process details to be confirmed by the school}}",
        },
      ],
    };
  if (slug === "school-uniform")
    return {
      boys: {
        description: "{{Boys uniform details to be confirmed by the school}}",
        imagePublicId: "",
        imageAlt: "Boys school uniform",
      },
      girls: {
        description: "{{Girls uniform details to be confirmed by the school}}",
        imagePublicId: "",
        imageAlt: "Girls school uniform",
      },
    };
  if (slug === "co-curricular-activities")
    return {
      activities: [
        {
          title: "{{Activity to be confirmed}}",
          description: "{{Activity details to be confirmed by the school}}",
          imagePublicId: "",
          imageAlt: "Activity image",
        },
      ],
    };
  return {};
}

export function displayName(record: RecordData): string {
  return String(
    record.parentName ??
      record.name ??
      record.studentName ??
      record.childName ??
      record.title ??
      "Submission",
  );
}

export function displayContact(record: RecordData): string {
  return String(record.phone ?? record.email ?? "No contact details");
}

function formatSubmissionValue(value: unknown): string {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "object") {
    if (Array.isArray(value))
      return value.map(formatSubmissionValue).join(", ");
    return Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => `${key}: ${formatSubmissionValue(item)}`)
      .join(" · ");
  }
  return String(value);
}

function submissionFieldLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (character) => character.toUpperCase());
}

export function formatDate(value: string): string {
  return formatSchoolDate(value) || "Date unavailable";
}

export class ApiRequestError extends Error {
  errors: Record<string, string>;
  constructor(message: string, errors: Record<string, string> = {}) {
    super(message);
    this.errors = errors;
  }
}

export async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!response.ok) {
    const failure = await readValidationFailure(response);
    throw new ApiRequestError(
      failure.message || "The request could not be completed.",
      failure.errors,
    );
  }
  return (await response.json()) as T;
}

export { EmptyState, LoadingRows };
export function SubmissionStatusBadge({ status }: { status: string }) {
  const tone =
    status === "new" ? "info" : status === "contacted" ? "warning" : "success";
  return <StatusBadge tone={tone}>{status}</StatusBadge>;
}

export function SubmissionTable({
  rows,
  onStatusChange,
  canUpdateStatus = () => true,
}: {
  rows: Submission[];
  onStatusChange: (
    row: Submission,
    status: Submission["status"],
  ) => Promise<void>;
  canUpdateStatus?: (row: Submission) => boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-white">
      <Table className="w-full min-w-[850px] border-collapse text-left text-sm">
        <TableHeader className="bg-background-secondary text-xs uppercase tracking-wide text-text-muted">
          <TableRow>
            <TableHead className="px-4 py-3">Submission</TableHead>
            <TableHead className="px-4 py-3">Contact</TableHead>
            <TableHead className="px-4 py-3">Type</TableHead>
            <TableHead className="px-4 py-3">Received</TableHead>
            <TableHead className="px-4 py-3">Status</TableHead>
            <TableHead className="px-4 py-3">Update status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <TableRow key={`${row.submissionType}-${row.id}`} className="align-top">
              <TableCell className="px-4 py-4">
                <p className="font-semibold text-text-primary">
                  {displayName(row)}
                </p>
                <p className="mt-1 max-w-[240px] truncate text-xs text-text-muted">
                  {String(row.subject ?? row.message ?? "")}
                </p>
                <details className="mt-2 text-xs">
                  <summary className="w-fit cursor-pointer font-semibold text-brand-deep underline underline-offset-2">
                    View all details
                  </summary>
                  <dl className="mt-3 grid max-w-md gap-2 rounded-xl border border-border bg-background-secondary p-3 sm:grid-cols-2">
                    {Object.entries(row)
                      .filter(
                        ([key, value]) =>
                          ![
                            "hashedIp",
                            "website",
                            "id",
                            "submissionType",
                            "status",
                            "createdAt",
                            "updatedAt",
                          ].includes(key) &&
                          value !== undefined &&
                          value !== "",
                      )
                      .map(([key, value]) => (
                        <div
                          key={key}
                          className={key === "message" ? "sm:col-span-2" : ""}
                        >
                          <dt className="font-semibold text-text-primary">
                            {submissionFieldLabel(key)}
                          </dt>
                          <dd className="mt-1 whitespace-pre-wrap break-words text-text-secondary">
                            {key === "attachment" &&
                            typeof value === "object" &&
                            value !== null &&
                            typeof (value as { originalName?: unknown })
                              .originalName === "string" ? (
                              <Attachment size="xs" className="max-w-72 border-slate-200 bg-white">
                                <AttachmentMedia className="bg-orange-50 text-orange-700" />
                                <AttachmentContent>
                                  <AttachmentTitle>{(value as { originalName: string }).originalName}</AttachmentTitle>
                                  <AttachmentDescription>Submitted attachment · Download</AttachmentDescription>
                                </AttachmentContent>
                                <AttachmentTrigger render={<a href={`/api/admin/submission-attachment?id=${encodeURIComponent(row.id)}&collection=${encodeURIComponent(row.submissionType)}`} aria-label={`Download ${(value as { originalName: string }).originalName}`} />} />
                              </Attachment>
                            ) : key === "attachments" &&
                              Array.isArray(value) ? (
                              <ul className="space-y-1">
                                {value.map((item, index) => {
                                  if (
                                    typeof item !== "object" ||
                                    item === null ||
                                    !("kind" in item) ||
                                    !("originalName" in item)
                                  )
                                    return null;
                                  const attachment = item as {
                                    kind: string;
                                    originalName: string;
                                  };
                                  return (
                                    <li key={`${attachment.kind}-${index}`}>
                                      <Attachment size="xs" className="max-w-72 border-slate-200 bg-white">
                                        <AttachmentMedia className="bg-orange-50 text-orange-700" />
                                        <AttachmentContent>
                                          <AttachmentTitle>{attachment.originalName}</AttachmentTitle>
                                          <AttachmentDescription>{attachment.kind} · Download</AttachmentDescription>
                                        </AttachmentContent>
                                        <AttachmentTrigger render={<a href={`/api/admin/submission-attachment?id=${encodeURIComponent(row.id)}&collection=${encodeURIComponent(row.submissionType)}&kind=${encodeURIComponent(attachment.kind)}`} aria-label={`Download ${attachment.originalName}`} />} />
                                      </Attachment>
                                    </li>
                                  );
                                })}
                              </ul>
                            ) : (
                              formatSubmissionValue(value)
                            )}
                          </dd>
                        </div>
                      ))}
                    <div>
                      <dt className="font-semibold text-text-primary">
                        Received
                      </dt>
                      <dd className="mt-1 text-text-secondary">
                        {formatDate(row.createdAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-text-primary">
                        Status
                      </dt>
                      <dd className="mt-1 text-text-secondary">
                        {row.status || "new"}
                      </dd>
                    </div>
                  </dl>
                </details>
              </TableCell>
              <TableCell className="px-4 py-4 text-text-secondary">
                {displayContact(row)}
              </TableCell>
              <TableCell className="px-4 py-4 text-text-secondary">
                {row.submissionType
                  .replace(/([A-Z])/g, " $1")
                  .replace(/Enquiries|Complaints/g, "")
                  .trim()}
              </TableCell>
              <TableCell className="px-4 py-4 text-text-muted">
                {formatDate(row.createdAt)}
              </TableCell>
              <TableCell className="px-4 py-4">
                <SubmissionStatusBadge status={row.status || "new"} />
              </TableCell>
              <TableCell className="px-4 py-4">
                {canUpdateStatus(row) ? (
                  <Select
                    aria-label={`Update status for ${displayName(row)}`}
                    value={row.status || "new"}
                    onChange={(event) =>
                      void onStatusChange(
                        row,
                        event.target.value as Submission["status"],
                      )
                    }
                    className="rounded-lg border border-border bg-white px-2 py-2 text-xs text-text-secondary"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </Select>
                ) : (
                  <span className="text-text-muted">—</span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {rows.length === 0 && (
        <div className="p-6">
          <EmptyState
            title="No submissions found"
            description="Try changing your search or status filter. New website submissions will appear here."
          />
        </div>
      )}
    </div>
  );
}

export function BlockEditor({
  value,
  onChange,
}: {
  value: RecordData[];
  onChange: (value: RecordData[]) => void;
}) {
  function update(index: number, patch: RecordData) {
    onChange(
      value.map((block, itemIndex) =>
        itemIndex === index ? { ...block, ...patch } : block,
      ),
    );
  }
  function add(type: "heading" | "paragraph" | "richText" | "list") {
    const next: RecordData =
      type === "list" ? { type, items: [""] } : { type, text: "" };
    onChange([...value, next]);
  }
  return (
    <div className="space-y-4">
      {value.map((block, index) => (
        <div
          key={`${String(block.type)}-${index}`}
          className="rounded-xl border border-border p-4"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              {String(block.type)} block
            </span>
            <button
              type="button"
              onClick={() =>
                onChange(value.filter((_, itemIndex) => itemIndex !== index))
              }
              className="text-xs font-semibold text-status-danger hover:underline"
            >
              Remove
            </button>
          </div>
          {block.type === "list" ? (
            <Textarea
              aria-label={`List block ${index + 1} items, one per line`}
              rows={4}
              value={
                Array.isArray(block.items)
                  ? block.items.map(String).join("\n")
                  : ""
              }
              onChange={(event) =>
                update(index, { items: event.target.value.split("\n") })
              }
              placeholder="One list item per line"
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-brand-action"
            />
          ) : (
            <Textarea
              aria-label={`${String(block.type)} block ${index + 1} text`}
              rows={block.type === "heading" ? 2 : 5}
              value={String(block.text ?? "")}
              onChange={(event) => update(index, { text: event.target.value })}
              placeholder={
                block.type === "heading"
                  ? "Section heading"
                  : block.type === "richText"
                    ? "Write rich text. Use **bold** or [link text](https://example.com)."
                    : "Write paragraph content."
              }
              className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-brand-action"
            />
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => add("heading")}
          className="rounded-lg bg-background-secondary px-3 py-2 text-xs font-semibold"
        >
          Add heading
        </button>
        <button
          type="button"
          onClick={() => add("paragraph")}
          className="rounded-lg bg-background-secondary px-3 py-2 text-xs font-semibold"
        >
          Add paragraph
        </button>
        <button
          type="button"
          onClick={() => add("richText")}
          className="rounded-lg bg-background-secondary px-3 py-2 text-xs font-semibold"
        >
          Add rich text
        </button>
        <button
          type="button"
          onClick={() => add("list")}
          className="rounded-lg bg-background-secondary px-3 py-2 text-xs font-semibold"
        >
          Add list
        </button>
      </div>
    </div>
  );
}
