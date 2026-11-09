"use client";

import Image from "next/image";
import { CldImage } from "next-cloudinary";
import { useMemo, useState } from "react";
import type { StaffMember } from "@/lib/staff-data";

const BLUR_PLACEHOLDER =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAzMiAyNCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMzIiIGhlaWdodD0iMjQiIGZpbGw9IiNlNWU3ZWIiLz48L3N2Zz4=";

function StaffPhoto({ member }: { member: StaffMember }) {
  const className = "h-full w-full object-cover";
  if (member.photoPublicId) {
    return (
      <CldImage
        src={member.photoPublicId}
        alt={member.photoAlt}
        width={640}
        height={720}
        crop="fill"
        gravity="face"
        format="auto"
        quality="auto"
        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
        loading="lazy"
        placeholder="blur"
        blurDataURL={BLUR_PLACEHOLDER}
        className={className}
      />
    );
  }
  return (
    <Image
      src={member.photoUrl}
      alt={member.photoAlt}
      width={640}
      height={720}
      sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 25vw"
      loading="lazy"
      placeholder="blur"
      blurDataURL={BLUR_PLACEHOLDER}
      unoptimized
      className={className}
    />
  );
}

export function StaffDirectory({ members }: { members: StaffMember[] }) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("all");
  const departments = useMemo(
    () =>
      Array.from(new Set(members.map((member) => member.department))).sort(
        (a, b) => a.localeCompare(b),
      ),
    [members],
  );
  const filtered = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return members.filter((member) => {
      const matchesDepartment =
        department === "all" || member.department === department;
      const matchesSearch =
        !query ||
        [member.name, member.role, member.department].some((value) =>
          value.toLocaleLowerCase().includes(query),
        );
      return matchesDepartment && matchesSearch;
    });
  }, [members, search, department]);
  const grouped = useMemo(() => {
    const groups = new Map<string, StaffMember[]>();
    for (const member of filtered) {
      const current = groups.get(member.department) ?? [];
      current.push(member);
      groups.set(member.department, current);
    }
    return Array.from(groups.entries());
  }, [filtered]);

  return (
    <>
      <div className="mb-9 grid gap-3 rounded-2xl border border-border bg-white p-4 sm:grid-cols-[minmax(0,1fr)_240px] sm:p-5">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-text-secondary">
            Search staff
          </span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, role or department"
            className="w-full rounded-xl border border-border px-4 py-3 text-sm text-text-primary outline-none transition-colors placeholder:text-text-disabled focus:border-brand-action focus:ring-2 focus:ring-brand-sky/40"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-text-secondary">
            Department
          </span>
          <select
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-text-primary outline-none focus:border-brand-action focus:ring-2 focus:ring-brand-sky/40"
          >
            <option value="all">All departments</option>
            {departments.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <p className="text-base font-normal leading-6 text-text-secondary">
            Staff details will be added soon.
          </p>
        </div>
      ) : (
        <div className="space-y-12">
          {grouped.map(([groupName, groupMembers]) => (
            <section
              key={groupName}
              aria-labelledby={`department-${groupName.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
            >
              <div className="mb-5 flex items-center justify-between gap-4">
                <h2
                  id={`department-${groupName.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`}
                  className="text-3xl font-semibold leading-9 text-text-primary"
                >
                  {groupName}
                </h2>
                <span className="text-sm font-normal leading-5 text-text-muted">
                  {groupMembers.length}{" "}
                  {groupMembers.length === 1 ? "staff member" : "staff members"}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {groupMembers.map((member) => (
                  <article
                    key={member.id}
                    className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm"
                  >
                    <div className="aspect-[4/5] overflow-hidden bg-background-secondary">
                      <StaffPhoto member={member} />
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-medium leading-7 text-text-primary">
                        {member.name}
                      </h3>
                      <p className="text-sm font-semibold leading-5 mt-1 text-text-secondary">
                        {member.role}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
