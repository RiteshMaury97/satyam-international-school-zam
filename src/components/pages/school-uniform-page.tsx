import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shared/ui/DataTable/Table";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpen,
  GraduationCap,
  UsersThree,
} from "@phosphor-icons/react/dist/ssr";

type UniformRow = { level: string; boys: string; girls: string };

function UniformTable({ title, rows }: { title: string; rows: UniformRow[] }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#e5d5cc] bg-white shadow-sm">
      <h3 className="flex items-center gap-3 bg-gradient-to-r from-[#fff0e5] to-[#fff8f2] px-4 py-3 text-lg font-bold text-[#101f50] sm:text-xl">
        <span className="grid size-9 place-items-center rounded-lg bg-white text-[#f47712]">
          <BookOpen size={24} weight="duotone" aria-hidden="true" />
        </span>
        {title}
      </h3>
      <div className="overflow-x-auto">
        <Table className="w-full min-w-[620px] border-collapse text-left text-sm">
          <TableHeader>
            <TableRow className="bg-[#14254d] text-white">
              <TableHead scope="col" className="w-[19%] px-3 py-3 font-bold">
                Class / Level
              </TableHead>
              <TableHead
                scope="col"
                className="w-[40%] border-l border-white/25 px-3 py-3 font-bold"
              >
                Boys
              </TableHead>
              <TableHead
                scope="col"
                className="border-l border-white/25 px-3 py-3 font-bold"
              >
                Girls
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow
                key={row.level}
                className={index % 2 === 0 ? "bg-white" : "bg-[#fff9f5]"}
              >
                <TableHead
                  scope="row"
                  className="border-b border-r border-[#eadbd2] bg-[#fff0e5] px-3 py-3 align-middle font-bold text-[#17264f]"
                >
                  {row.level}
                </TableHead>
                <TableCell className="border-b border-r border-[#eadbd2] px-3 py-3 align-middle leading-5 text-[#252b4e]">
                  {row.boys}
                </TableCell>
                <TableCell className="border-b border-[#eadbd2] px-3 py-3 align-middle leading-5 text-[#252b4e]">
                  {row.girls}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

const uniformColors = [
  { title: "Nursery", color: "bg-[#18834b]", text: "Green T-shirt" },
  { title: "L.K.G.", color: "bg-[#f3cd00]", text: "Yellow T-shirt" },
  { title: "U.K.G. – VIII", color: "bg-[#33669c]", text: "Blue check uniform" },
  { title: "VI – XII (Girls)", color: "bg-[#253d70]", text: "Sameez–Salwar" },
  { title: "Wednesday", color: "bg-[#d63837]", text: "House dress" },
  { title: "Saturday", color: "bg-[#f1f2f3]", text: "White uniform" },
];

export function SchoolUniformPage() {
  return (
    <main id="main-content" className="bg-[#fff9f6] text-[#101f50]">
      <section className="relative isolate flex min-h-[190px] items-center overflow-hidden bg-[#252b4e] sm:min-h-[215px]">
        <Image
          src="/img/schoolbuilding/satyam-school-building.jpeg"
          alt="Satyam International School campus"
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[center_42%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#11162f]/95 via-[#11162f]/75 to-[#11162f]/10"
        />
        <div
          aria-hidden="true"
          className="absolute -left-28 -top-44 -z-10 size-[29rem] rounded-full border-[18px] border-[#f47712]/85"
        />
        <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex flex-wrap items-center gap-2 text-sm text-white/80"
          >
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span aria-hidden="true">›</span>
            <Link
              href="/school-info/academic-system"
              className="hover:text-white"
            >
              School Info
            </Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="text-white">
              School Uniform
            </span>
          </nav>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            School <span className="text-[#ff921f]">Uniform</span>
          </h1>
          <p className="mt-2 text-base text-white sm:text-lg">
            Prescribed uniform for a disciplined and united school
          </p>
          <div
            aria-hidden="true"
            className="mt-4 h-1 w-24 rounded-full bg-[#f47712]"
          />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="rounded-3xl border border-[#d8e7fb] bg-gradient-to-br from-[#edf5ff] to-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <GraduationCap
                size={34}
                weight="duotone"
                className="text-[#f47712]"
                aria-hidden="true"
              />
              <h2 className="text-xl font-bold">Our School’s Vision</h2>
            </div>
            <div
              aria-hidden="true"
              className="mb-3 ml-12 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
            />
            <p className="pl-12 text-sm leading-6 text-[#252b4e]">
              A school of excellence, encouraging transformation. We believe in
              academic freedom, tolerance and experimentation.
            </p>
          </section>
          <section className="rounded-3xl border border-[#f5dfd1] bg-gradient-to-br from-[#fff2e9] to-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <UsersThree
                size={34}
                weight="duotone"
                className="text-[#f47712]"
                aria-hidden="true"
              />
              <h2 className="text-xl font-bold">School Uniform</h2>
            </div>
            <div
              aria-hidden="true"
              className="mb-3 ml-12 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
            />
            <p className="pl-12 text-sm leading-6 text-[#252b4e]">
              Please send students to school neatly dressed in the prescribed
              uniform. Students without the required uniform may be asked to
              follow up with the school office before attending class.
            </p>
          </section>
        </div>

        <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.75fr)_minmax(300px,.8fr)]">
          <section
            aria-labelledby="uniform-details-heading"
            className="space-y-4"
          >
            <div className="flex items-center gap-3">
              <BookOpen
                size={36}
                weight="duotone"
                className="text-[#f47712]"
                aria-hidden="true"
              />
              <h2
                id="uniform-details-heading"
                className="text-2xl font-bold sm:text-3xl"
              >
                Uniform Details
              </h2>
            </div>
            <UniformTable
              title="Monday to Saturday — Nursery & L.K.G."
              rows={[
                {
                  level: "Gr. Nursery",
                  boys: "Green T-shirt, dark navy-blue pants, black shoes, grey socks and belt for all days.",
                  girls:
                    "Green T-shirt, dark navy-blue skirt, black shoes, grey socks and belt for all days.",
                },
                {
                  level: "Gr. L.K.G.",
                  boys: "Yellow T-shirt, dark navy-blue pants, black shoes, grey socks and belt for all days.",
                  girls:
                    "Yellow T-shirt, dark navy-blue skirt, black shoes, grey socks and belt for all days.",
                },
              ]}
            />
            <UniformTable
              title="Monday, Tuesday, Thursday & Friday"
              rows={[
                {
                  level: "Gr. U.K.G. to VIII",
                  boys: "Blue check shirt, dark navy-blue pants, black shoes, grey socks, belt and tie.",
                  girls:
                    "Blue check shirt, dark navy-blue skirt, black shoes, grey socks, belt and tie.",
                },
                {
                  level: "Gr. VI to XII",
                  boys: "Please follow the current class uniform circular.",
                  girls:
                    "Blue check Sameez, dark navy-blue Salwar with waistcoat, black shoes and grey socks.",
                },
              ]}
            />
            <UniformTable
              title="House Dress — Wednesday & Saturday"
              rows={[
                {
                  level: "Wednesday — U.K.G. to VIII",
                  boys: "House T-shirt, dark navy-blue pants, black shoes, grey socks and belt.",
                  girls:
                    "House T-shirt, dark navy-blue skirt, black shoes, grey socks and belt.",
                },
                {
                  level: "Wednesday — VI to XII",
                  boys: "Please follow the current class uniform circular.",
                  girls:
                    "Blue check Sameez, dark navy-blue Salwar with waistcoat, black shoes and grey socks.",
                },
                {
                  level: "Saturday — U.K.G. to VIII",
                  boys: "White T-shirt, white pants, white shoes, white socks and belt.",
                  girls:
                    "White T-shirt, white skirt, white shoes, white socks and belt.",
                },
                {
                  level: "Saturday — VI to XII",
                  boys: "Please follow the current class uniform circular.",
                  girls:
                    "White Sameez–Salwar with dark navy-blue waistcoat, white shoes and white socks.",
                },
              ]}
            />
            <p className="rounded-xl border border-[#f5dfd1] bg-[#fff5ed] p-4 text-sm leading-5 text-[#4a4f60]">
              Uniform styles may vary by class. Please confirm the current
              class-specific requirements with the school office before
              purchasing items.
            </p>
          </section>

          <aside
            aria-labelledby="uniform-glance-heading"
            className="rounded-3xl border border-[#f5dfd1] bg-white/90 p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-center gap-3">
              <UsersThree
                size={34}
                weight="duotone"
                className="text-[#f47712]"
                aria-hidden="true"
              />
              <h2
                id="uniform-glance-heading"
                className="text-xl font-bold sm:text-2xl"
              >
                Uniform at a Glance
              </h2>
            </div>
            <div
              aria-hidden="true"
              className="mb-4 ml-12 mt-2 h-0.5 bg-gradient-to-r from-[#f47712] to-transparent"
            />
            <div className="grid grid-cols-2 gap-3">
              {uniformColors.map(({ title, color, text }) => (
                <article
                  key={title}
                  className="rounded-2xl border border-[#f5dfd1] bg-[#fffaf7] p-4 text-center"
                >
                  <span
                    className={`mx-auto block h-12 w-16 rounded-xl border border-black/10 shadow-inner ${color}`}
                    aria-hidden="true"
                  />
                  <h3 className="mt-3 text-sm font-bold">{title}</h3>
                  <p className="mt-1 text-xs leading-4 text-[#596174]">
                    {text}
                  </p>
                </article>
              ))}
            </div>
            <div className="mt-5 rounded-2xl bg-[#fff0e5] p-4">
              <h3 className="font-bold">Need uniform guidance?</h3>
              <p className="mt-1 text-sm leading-5 text-[#38415b]">
                Contact the class teacher for class-specific details.
              </p>
              <Link
                href="/contact/contact-us"
                className="mt-3 inline-flex min-h-10 items-center rounded-full bg-[#f47712] px-4 text-sm font-bold text-white"
              >
                Contact the School
              </Link>
            </div>
          </aside>
        </div>

        <section className="grid gap-5 rounded-3xl border border-[#f5dfd1] bg-gradient-to-r from-[#fff2e9] via-white to-[#fff2e9] p-5 sm:grid-cols-2 sm:p-6">
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-[#f47712]">
              <UsersThree size={28} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold">Principal–Director</h2>
              <p className="mt-2 text-sm leading-5 text-[#38415b]">
                Meetings are by prior appointment. Please contact the school
                office to arrange a suitable time.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 border-[#f3d8ca] sm:border-l sm:pl-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-[#f47712]">
              <GraduationCap size={28} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold">
                Class Teachers &amp; Subject Teachers
              </h2>
              <p className="mt-2 text-sm leading-5 text-[#38415b]">
                For academic or uniform-related questions, contact the relevant
                class teacher through the school office.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
