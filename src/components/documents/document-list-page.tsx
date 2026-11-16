"use client";

import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { useMemo, useState } from "react";
import type { DocumentPageConfig, SchoolDocument } from "@/lib/document-data";
import { SiteBreadcrumb } from "@/components/shared/layout/Breadcrumb";
import { Attachment, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from "@/components/ui/attachment";

type Props = { config: DocumentPageConfig; documents: SchoolDocument[] };

function downloadUrl(document: SchoolDocument): string {
  if (!document.secureUrl) return "";
  return document.secureUrl.replace(
    /\/(raw|image|video)\/upload\//,
    "/$1/upload/fl_attachment/",
  );
}

export function DocumentListPage({ config, documents }: Props) {
  const [selectedClass, setSelectedClass] = useState("all");
  const classes = useMemo(
    () =>
      [
        ...new Set(
          documents.map((item) => item.className.trim()).filter(Boolean),
        ),
      ].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })),
    [documents],
  );
  const visibleDocuments = useMemo(
    () =>
      documents.filter(
        (item) =>
          selectedClass === "all" || item.className.trim() === selectedClass,
      ),
    [documents, selectedClass],
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <SiteBreadcrumb
        className="mb-5"
        items={[
          { label: "School Info", href: "/school-info" },
          { label: config.title },
        ]}
      />
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-brand-french">
          School resources
        </p>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight text-text-primary sm:text-5xl">
          {config.title}
        </h1>
        {config.academicYear && (
          <p className="mt-2 text-base text-text-secondary">
            Academic year {config.academicYear}
          </p>
        )}
        <p className="mt-3 text-base text-text-secondary">
          View or download the documents published by the school.
        </p>
      </header>

      {config.classFilter && classes.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <FieldLabel
            htmlFor="document-class-filter"
            className="text-sm font-semibold text-text-secondary"
          >
            Filter by class
          </FieldLabel>
          <Select
            id="document-class-filter"
            value={selectedClass}
            onChange={(event) => setSelectedClass(event.target.value)}
            className="min-w-40 rounded-xl border border-border bg-white px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-brand-deep"
          >
            <option value="all">All classes</option>
            {classes.map((className) => (
              <option key={className} value={className}>
                {className}
              </option>
            ))}
          </Select>
        </div>
      )}

      {visibleDocuments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-background-secondary px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-text-primary">
            Documents will be added soon.
          </h2>
          <p className="mt-2 text-sm text-text-muted">
            Please check this page again later.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-white">
          <div className="hidden grid-cols-[minmax(0,1.6fr)_0.65fr_0.65fr_0.65fr_190px] gap-4 bg-background-secondary px-5 py-3 text-xs font-semibold uppercase tracking-wide text-text-muted md:grid">
            <span>Document</span>
            <span>Class</span>
            <span>Year</span>
            <span>File size</span>
            <span>Actions</span>
          </div>
          <ul className="divide-y divide-slate-200">
            {visibleDocuments.map((document) => (
              <li
                key={document.id}
                className="grid gap-3 px-4 py-5 sm:px-5 md:grid-cols-[minmax(0,1.6fr)_0.65fr_0.65fr_0.65fr_190px] md:items-center md:gap-4"
              >
                <div className="min-w-0">
                  <h2 className="font-semibold text-text-primary">
                    {document.title}
                  </h2>
                  {document.fileName && (
                    <Attachment size="xs" className="mt-2 max-w-full border-slate-200 bg-white">
                      <AttachmentMedia className="bg-orange-50 text-orange-700" />
                      <AttachmentContent>
                        <AttachmentTitle className="text-xs">{document.fileName}</AttachmentTitle>
                        <AttachmentDescription>{document.fileSize} · View document</AttachmentDescription>
                      </AttachmentContent>
                      <AttachmentTrigger render={<a href={document.secureUrl} target="_blank" rel="noopener noreferrer" aria-label={`View ${document.fileName}`} />} />
                    </Attachment>
                  )}
                </div>
                <div className="text-sm text-text-secondary">
                  <span className="font-semibold text-text-secondary md:hidden">
                    Class:{" "}
                  </span>
                  {document.className || "All classes"}
                </div>
                <div className="text-sm text-text-secondary">
                  <span className="font-semibold text-text-secondary md:hidden">
                    Year:{" "}
                  </span>
                  {document.academicYear || "—"}
                </div>
                <div className="text-sm text-text-secondary">
                  <span className="font-semibold text-text-secondary md:hidden">
                    File size:{" "}
                  </span>
                  {document.fileSize}
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={document.secureUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline min-h-10"
                  >
                    View
                  </a>
                  <a
                    href={downloadUrl(document)}
                    target="_blank"
                    rel="noopener noreferrer"
                    download={document.fileName || undefined}
                    className="btn btn-primary min-h-10"
                  >
                    Download
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
