"use client";

import { Select } from "@/components/shared/ui/Select";
import { FieldLabel } from "@/components/shared/form/Field";
import { MasterSelect } from "@/features/master-data/components/MasterSelect";
import { useEffect, useState } from "react";
import { useCurrentSession, useSections } from "@/features/master-data/hooks/useMasterData";

export function ClassSectionSessionFilter({
  showClass = true,
  showSection = true,
  showSession = true,
  showSubject = false,
  onChange,
  source = "admin",
}: {
  showClass?: boolean;
  showSection?: boolean;
  showSession?: boolean;
  showSubject?: boolean;
  source?: "admin" | "public";
  onChange?: (filters: {
    classId: string;
    sectionId: string;
    sessionId: string;
    subjectId: string;
  }) => void;
}) {
  const [filters, setFilters] = useState({
    classId: "all",
    sectionId: "all",
    sessionId: "all",
    subjectId: "all",
  });
  const sectionOptions = useSections(filters.classId === "all" ? undefined : filters.classId, true, source);
  const currentSession = useCurrentSession(source);
  useEffect(() => {
    if (filters.sessionId === "all" && currentSession.item) {
      const next = { ...filters, sessionId: currentSession.item.id };
      setFilters(next);
      onChange?.(next);
    }
  }, [currentSession.item, filters, onChange]);
  function update(key: keyof typeof filters, value: string | string[]) {
    const next = {
      ...filters,
      [key]: Array.isArray(value) ? value[0] || "all" : value,
    };
    if (key === "classId") next.sectionId = "all";
    setFilters(next);
    onChange?.(next);
  }
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {showClass && (
        <MasterSelect
          type="classes"
          source={source}
          label="Class"
          value={filters.classId}
          includeAll
          onChange={(value) => update("classId", value)}
        />
      )}
      {showSection && (
        <FieldLabel className="block text-sm font-semibold">Section<Select className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-normal" value={filters.sectionId} onChange={(event) => update("sectionId", event.target.value)} disabled={sectionOptions.loading || !sectionOptions.items.length}><option value="all">All sections</option>{sectionOptions.items.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></FieldLabel>
      )}
      {showSession && (
        <MasterSelect
          type="sessions"
          source={source}
          label="Session"
          value={filters.sessionId}
          includeAll
          onChange={(value) => update("sessionId", value)}
        />
      )}
      {showSubject && (
        <MasterSelect
          type="subjects"
          source={source}
          label="Subject"
          value={filters.subjectId}
          includeAll
          onChange={(value) => update("subjectId", value)}
        />
      )}
    </div>
  );
}
