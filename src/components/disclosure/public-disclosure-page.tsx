import type { PublicDisclosureData } from "@/lib/disclosure-data";

type Props = { data: PublicDisclosureData };

function updatedLabel(value: string): string {
  if (!value) return "{{Last updated date to be provided by the school}}";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "{{Last updated date to be provided by the school}}" :
    date.toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
}

function disclosureDownloadUrl(url: string): string {
  return url.replace(/\/(raw|image|video)\/upload\//, "/$1/upload/fl_attachment/");
}

export function PublicDisclosurePage({ data }: Props) {
  return (
    <main id="main-content" className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 lg:px-8 print:max-w-none print:px-0 print:py-0">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-slate-500 print:hidden">
        <a href="/" className="hover:text-[#172B4D]">Home</a><span className="mx-2">/</span>
        <span className="text-slate-800">Mandatory Public Disclosure</span>
      </nav>
      <header className="mb-9 flex flex-col gap-5 border-b border-slate-200 pb-7 sm:flex-row sm:items-end sm:justify-between print:mb-5 print:pb-4">
        <div className="max-w-3xl">
          <p className="text-sm font-medium leading-5 text-[#172B4D]">Satyam International School</p>
          <h1 className="text-5xl font-semibold leading-none tracking-tight mt-3 text-slate-900">Mandatory Public Disclosure</h1>
          <p className="text-base font-normal leading-6 mt-4 text-slate-600">School information and supporting documents published for public reference.</p>
          <p className="mt-3 text-sm text-slate-600"><span className="font-semibold text-slate-800">Last updated:</span> {updatedLabel(data.lastUpdated)}</p>
        </div>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center justify-center rounded-lg px-3 py-2 text-base font-semibold leading-6 transition duration-300 ease-school active:scale-[.98] w-fit bg-[#172B4D] text-white print:hidden">Print this page</button>
      </header>

      <div className="space-y-9">
        {data.sections.map((section) => (
          <section key={section.id} aria-labelledby={`disclosure-${section.id}`} className="break-inside-avoid">
            <h2 id={`disclosure-${section.id}`} className="text-3xl font-semibold leading-9 mb-4 border-b border-slate-200 pb-3 text-slate-900">{section.title}</h2>
            {section.id === "staff-teaching" && data.teachingStaff.length > 0 ? (
              <div className="mb-4 overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Designation</th><th className="px-4 py-3">Qualification</th><th className="px-4 py-3">Experience</th></tr></thead>
                  <tbody>{data.teachingStaff.map((member) => <tr key={member.id} className="border-t border-slate-200"><td className="px-4 py-3 font-semibold text-slate-900">{member.name}</td><td className="px-4 py-3 text-slate-700">{member.role}</td><td className="px-4 py-3 text-slate-700">{member.qualification}</td><td className="px-4 py-3 text-slate-700">{member.experience}</td></tr>)}</tbody>
                </table>
              </div>
            ) : null}
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600"><tr><th className="w-[34%] px-4 py-3">Particulars</th><th className="px-4 py-3">Details</th><th className="w-36 px-4 py-3">Document</th></tr></thead>
                <tbody>
                  {section.rows.map((row) => (
                    <tr key={row.id} className="border-t border-slate-200 align-top">
                      <th scope="row" className="px-4 py-3 font-semibold text-slate-800">{row.label}</th>
                      <td className="whitespace-pre-wrap px-4 py-3 text-slate-700">{row.value || "{{Information to be provided by the school}}"}</td>
                      <td className="px-4 py-3">{row.fileUrl ? <a href={row.fileUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#172B4D] underline underline-offset-2 print:text-black">View PDF</a> : <span className="text-slate-500">{"{{Document not provided}}"}</span>}{row.fileUrl && <a href={disclosureDownloadUrl(row.fileUrl)} target="_blank" rel="noopener noreferrer" className="ml-3 font-semibold text-[#172B4D] underline underline-offset-2 print:hidden">Download</a>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>
      <footer className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-500 print:mt-5">Satyam International School · Mandatory Public Disclosure</footer>
    </main>
  );
}
