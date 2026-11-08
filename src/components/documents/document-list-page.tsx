"use client";

import { useMemo, useState } from "react";
import type { DocumentPageConfig, SchoolDocument } from "@/lib/document-data";

type Props = { config: DocumentPageConfig; documents: SchoolDocument[] };

function downloadUrl(document: SchoolDocument): string {
  if (!document.secureUrl) return "";
  return document.secureUrl.replace(/\/(raw|image|video)\/upload\//, "/$1/upload/fl_attachment/");
}

export function DocumentListPage({ config, documents }: Props) {
  const [selectedClass, setSelectedClass] = useState("all");
  const classes = useMemo(() => [...new Set(documents.map((item) => item.className.trim()).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true })), [documents]);
  const visibleDocuments = useMemo(() => documents.filter((item) =>
    selectedClass === "all" || item.className.trim() === selectedClass
  ), [documents, selectedClass]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-500">
        <a href="/" className="hover:text-[#172B4D]">Home</a><span className="mx-2">/</span>
        <span>School Info</span><span className="mx-2">/</span><span className="text-slate-800">{config.title}</span>
      </nav>
      <header className="mb-8 max-w-3xl">
        <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-[#A44B2A]">School resources</p>
        <h1 className="text-5xl font-semibold leading-none tracking-tight text-slate-900">{config.title}</h1>
        {config.academicYear && <p className="mt-2 text-base text-slate-600">Academic year {config.academicYear}</p>}
        <p className="mt-3 text-base text-slate-600">View or download the documents published by the school.</p>
      </header>

      {config.classFilter && classes.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <label htmlFor="document-class-filter" className="text-sm font-semibold text-slate-700">Filter by class</label>
          <select id="document-class-filter" value={selectedClass} onChange={(event) => setSelectedClass(event.target.value)}
            className="min-w-40 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#172B4D]">
            <option value="all">All classes</option>
            {classes.map((className) => <option key={className} value={className}>{className}</option>)}
          </select>
        </div>
      )}

      {visibleDocuments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-14 text-center">
          <h2 className="text-lg font-semibold text-slate-800">Documents will be added soon.</h2>
          <p className="mt-2 text-sm text-slate-500">Please check this page again later.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="hidden grid-cols-[minmax(0,1.6fr)_0.65fr_0.65fr_0.65fr_190px] gap-4 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 md:grid">
            <span>Document</span><span>Class</span><span>Year</span><span>File size</span><span>Actions</span>
          </div>
          <ul className="divide-y divide-slate-200">
            {visibleDocuments.map((document) => (
              <li key={document.id} className="grid gap-3 px-4 py-5 sm:px-5 md:grid-cols-[minmax(0,1.6fr)_0.65fr_0.65fr_0.65fr_190px] md:items-center md:gap-4">
                <div className="min-w-0">
                  <h2 className="font-semibold text-slate-900">{document.title}</h2>
                  {document.fileName && <p className="mt-1 truncate text-xs text-slate-500">{document.fileName}</p>}
                </div>
                <div className="text-sm text-slate-600"><span className="font-semibold text-slate-700 md:hidden">Class: </span>{document.className || "All classes"}</div>
                <div className="text-sm text-slate-600"><span className="font-semibold text-slate-700 md:hidden">Year: </span>{document.academicYear || "—"}</div>
                <div className="text-sm text-slate-600"><span className="font-semibold text-slate-700 md:hidden">File size: </span>{document.fileSize}</div>
                <div className="flex flex-wrap gap-2">
                  <a href={document.secureUrl} target="_blank" rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#172B4D] px-4 py-2 text-sm font-semibold text-[#172B4D] transition-transform hover:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#172B4D]">View</a>
                  <a href={downloadUrl(document)} target="_blank" rel="noopener noreferrer" download={document.fileName || undefined}
                    className="inline-flex min-h-10 items-center justify-center rounded-lg bg-[#172B4D] px-4 py-2 text-sm font-semibold text-white transition-transform hover:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#172B4D]">Download</a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
