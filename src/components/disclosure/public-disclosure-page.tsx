import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shared/ui/DataTable/Table";
import type {
  BoardResult,
  DisclosureRow,
  DisclosureSection,
  PublicDisclosureData,
} from "@/lib/disclosure-data";
import Link from "next/link";
import { PrintButton } from "@/components/shared/ui/PrintButton";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from "@/components/ui/attachment";
import { formatSchoolDate } from "@/lib/format/date";

type Props = { data: PublicDisclosureData };

function updatedLabel(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return formatSchoolDate(date);
}

function DocumentLink({ row }: { row: DisclosureRow }) {
  if (!row.fileUrl) {
    return (
      <span className="inline-flex flex-col gap-1 text-left text-xs text-text-muted">
        {row.fileName ? (
          <strong className="font-semibold text-text-secondary">
            {row.fileName}
          </strong>
        ) : (
          <strong className="font-semibold">Document link pending</strong>
        )}
        <span>Not uploaded</span>
      </span>
    );
  }

  return (
    <Attachment
      size="sm"
      className="max-w-64 border-slate-200 bg-white print:border-0 print:shadow-none"
    >
      <AttachmentMedia className="bg-emerald-50 text-emerald-700" />
      <AttachmentContent>
        <AttachmentTitle>{row.fileName || row.label}</AttachmentTitle>
        <AttachmentDescription>
          Document available · Click to view
        </AttachmentDescription>
      </AttachmentContent>
      <AttachmentTrigger
        render={
          <a
            href={row.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Click to view ${row.label}`}
          />
        }
      />
    </Attachment>
  );
}

function DisclosureTable({
  rows,
  type,
}: {
  rows: DisclosureRow[];
  type: "information" | "documents";
}) {
  const isDocumentTable = type === "documents";
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <Table className="w-full min-w-[660px] border-collapse text-left text-sm">
        <TableHeader className="bg-background-secondary text-xs font-bold uppercase tracking-wide text-text-primary">
          <TableRow>
            <TableHead scope="col" className="w-20 px-4 py-3">
              SL No.
            </TableHead>
            <TableHead scope="col" className="px-4 py-3">
              {isDocumentTable ? "Document / Information" : "Information"}
            </TableHead>
            <TableHead scope="col" className="px-4 py-3">
              {isDocumentTable ? "Upload Documents" : "Details"}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow
              key={row.id}
              className="border-t border-border align-middle even:bg-background-secondary/70"
            >
              <TableCell className="whitespace-nowrap px-4 py-3 text-text-muted">
                {index + 1}.
              </TableCell>
              <TableHead
                scope="row"
                className="min-w-[18rem] px-4 py-3 font-medium text-text-primary"
              >
                {row.label}
              </TableHead>
              <TableCell className="px-4 py-3 text-text-secondary">
                {isDocumentTable || row.fileUrl ? (
                  <DocumentLink row={row} />
                ) : (
                  <span className="whitespace-pre-wrap">
                    {row.value || "Not provided by the school"}
                  </span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function BoardResultsTable({ result }: { result: BoardResult }) {
  const cells = [
    ["Year", result.year],
    ["No. of registered students", result.registered],
    ["No. of students passed", result.passed],
    ["Pass percentage", result.passPercentage],
    ["Remarks", result.remarks],
  ];

  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <Table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <TableHeader className="bg-background-secondary text-xs font-bold uppercase tracking-wide text-text-primary">
          <TableRow>
            <TableHead scope="col" className="w-20 px-4 py-3">
              S. No.
            </TableHead>
            {cells.map(([label]) => (
              <TableHead scope="col" key={label} className="px-4 py-3">
                {label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow className="border-t border-border">
            <TableCell className="px-4 py-3 text-text-muted">1.</TableCell>
            {cells.map(([label, value]) => (
              <TableCell key={label} className="px-4 py-3 text-text-secondary">
                {value}
              </TableCell>
            ))}
          </TableRow>
        </TableBody>
      </Table>
    </div>
  );
}

function SectionContent({
  section,
  data,
}: {
  section: DisclosureSection;
  data: PublicDisclosureData;
}) {
  const isDocuments =
    section.id === "documents-and-information" ||
    section.id === "results-and-academics";

  return (
    <section
      key={section.id}
      aria-labelledby={`disclosure-${section.id}`}
      className="break-inside-avoid"
    >
      <h2
        id={`disclosure-${section.id}`}
        className="mb-4 text-xl font-bold leading-7 text-brand-deep sm:text-2xl"
      >
        {section.title}
      </h2>
      <DisclosureTable
        rows={section.rows}
        type={isDocuments ? "documents" : "information"}
      />

      {section.id === "results-and-academics" && (
        <div className="mt-7 space-y-6">
          {data.boardResults.map((result) => (
            <section
              key={result.className}
              aria-labelledby={`result-${result.className.replaceAll(" ", "-")}`}
            >
              <h3
                id={`result-${result.className.replaceAll(" ", "-")}`}
                className="mb-3 text-center text-lg font-bold text-brand-deep"
              >
                Result {result.className}
              </h3>
              <BoardResultsTable result={result} />
            </section>
          ))}
        </div>
      )}

      {section.id === "staff-teaching" && data.teachingStaff.length > 0 && (
        <div className="mt-7">
          <h3 className="mb-3 text-lg font-bold text-brand-deep">
            Teaching staff details
          </h3>
          <div className="overflow-x-auto rounded-xl border border-border">
            <Table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <TableHeader className="bg-background-secondary text-xs font-bold uppercase tracking-wide text-text-primary">
                <TableRow>
                  <TableHead className="px-4 py-3">Name</TableHead>
                  <TableHead className="px-4 py-3">Designation</TableHead>
                  <TableHead className="px-4 py-3">Qualification</TableHead>
                  <TableHead className="px-4 py-3">Experience</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.teachingStaff.map((member) => (
                  <TableRow
                    key={member.id}
                    className="border-t border-border even:bg-background-secondary/70"
                  >
                    <TableCell className="px-4 py-3 font-semibold text-text-primary">
                      {member.name}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-text-secondary">
                      {member.role}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-text-secondary">
                      {member.qualification}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-text-secondary">
                      {member.experience}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </section>
  );
}

export function PublicDisclosurePage({ data }: Props) {
  const lastUpdated = updatedLabel(data.lastUpdated);

  return (
    <main
      id="main-content"
      className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:px-8 print:max-w-none print:px-0 print:py-0"
    >
      <nav
        aria-label="Breadcrumb"
        className="mb-5 text-sm text-text-muted print:hidden"
      >
        <Link href="/" className="hover:text-brand-deep">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-text-primary">Mandatory Public Disclosure</span>
      </nav>

      <header className="mb-9 flex flex-col gap-5 border-b border-border pb-7 sm:flex-row sm:items-end sm:justify-between print:mb-5 print:pb-4">
        <div className="max-w-3xl">
          <p className="text-sm font-medium leading-5 text-brand-deep">
            Satyam International School
          </p>
          <h1 className="mt-3 text-4xl font-bold leading-tight tracking-tight text-text-primary sm:text-5xl">
            Mandatory Public Disclosure
          </h1>
          <p className="mt-4 text-base leading-6 text-text-secondary">
            School information and supporting documents published for public
            reference.
          </p>
          {lastUpdated && (
            <p className="mt-3 text-sm text-text-secondary">
              <span className="font-semibold text-text-primary">
                Last updated:
              </span>{" "}
              {lastUpdated}
            </p>
          )}
        </div>
        <PrintButton />
      </header>

      <div className="space-y-9 print:space-y-6">
        {data.sections.map((section) => (
          <SectionContent key={section.id} section={section} data={data} />
        ))}
      </div>
      <footer className="mt-10 border-t border-border pt-5 text-xs text-text-muted print:mt-5">
        Satyam International School · Mandatory Public Disclosure
      </footer>
    </main>
  );
}
