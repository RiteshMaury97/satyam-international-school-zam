"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { MasterItem, MasterType } from "@/lib/services/masterDataService";

type Store = {
  items: MasterItem[];
  loading: boolean;
  error: string;
  warning: string;
  seedReport: string;
  loaded: boolean;
};
type DataSource = "admin" | "public";
const store = new Map<string, Store>();
const listeners = new Map<string, Set<() => void>>();
const empty: Store = {
  items: [],
  loading: false,
  error: "",
  warning: "",
  seedReport: "",
  loaded: false,
};

function cacheKey(type: MasterType, source: DataSource) {
  return `${source}:${type}`;
}
function state(type: MasterType, source: DataSource) {
  return store.get(cacheKey(type, source)) || empty;
}
function publish(type: MasterType, source: DataSource, next: Store) {
  const key = cacheKey(type, source);
  store.set(key, next);
  listeners.get(key)?.forEach((listener) => listener());
}
function subscribe(type: MasterType, source: DataSource, listener: () => void) {
  const key = cacheKey(type, source);
  const set = listeners.get(key) || new Set<() => void>();
  set.add(listener);
  listeners.set(key, set);
  return () => set.delete(listener);
}

export async function refreshMasterData(
  type?: MasterType,
  source: DataSource = "admin",
) {
  const types = type
    ? [type]
    : ([
        ...new Set([
          ...[...store.keys()]
            .filter((key) => key.startsWith(`${source}:`))
            .map((key) => key.slice(source.length + 1)),
          "classes",
          "classGroups",
          "streams",
          "sections",
          "sessions",
          "subjects",
          "designations",
          "departments",
          "examTypes",
          "weekdays",
          "periodSlots",
        ]),
      ] as MasterType[]);
  await Promise.all(
    types.map(async (kind) => {
      publish(kind, source, {
        ...state(kind, source),
        loading: true,
        error: "",
      });
      try {
        const endpoint =
          source === "admin" ? "/api/admin/master-data" : "/api/master-data";
        const response = await fetch(`${endpoint}?type=${kind}`, {
          cache: source === "admin" ? "no-store" : "force-cache",
        });
        const result = (await response.json()) as {
          items?: MasterItem[];
          error?: string;
          seedWarnings?: string[];
          seeded?: {
            classGroups?: Array<{ id: string; name: string; classIds: string[] }>;
            streamIds?: string[];
          };
        };
        if (!response.ok)
          throw new Error(result.error || "Master data could not be loaded.");
        publish(kind, source, {
          items: result.items || [],
          loading: false,
          error: "",
          warning: (result.seedWarnings || []).join(" "),
          seedReport:
            result.seeded &&
            ((result.seeded.classGroups?.length || 0) +
              (result.seeded.streamIds?.length || 0) >
              0)
              ? `Seeded Class Groups: ${(result.seeded.classGroups || []).map((group) => `${group.name} (${group.id}; classes: ${group.classIds.join(", ")})`).join("; ")}. Streams: ${(result.seeded.streamIds || []).join(", ")}.`
              : "",
          loaded: true,
        });
      } catch (cause) {
        publish(kind, source, {
          ...state(kind, source),
          loading: false,
          error:
            cause instanceof Error
              ? cause.message
              : "Master data could not be loaded.",
          warning: "",
          seedReport: "",
          loaded: true,
        });
      }
    }),
  );
}

export function useMasterData(
  type: MasterType,
  activeOnly = true,
  source: DataSource = "admin",
) {
  const current = useSyncExternalStore(
    (listener) => subscribe(type, source, listener),
    () => state(type, source),
    () => empty,
  );
  useEffect(() => {
    if (!current.loaded && !current.loading)
      void refreshMasterData(type, source);
  }, [current.loaded, current.loading, type, source]);
  return {
    ...current,
    items: activeOnly
      ? current.items.filter((item) => item.isActive !== false)
      : current.items,
    refresh: () => refreshMasterData(type, source),
  };
}

export function useClasses(activeOnly = true, source: DataSource = "admin") {
  return useMasterData("classes", activeOnly, source);
}
export function useSections(
  classId?: string,
  activeOnly = true,
  source: DataSource = "admin",
) {
  const sections = useMasterData("sections", activeOnly, source);
  const classes = useClasses(activeOnly, source);
  const classRecord = classes.items.find((item) => item.id === classId);
  const linked = Array.isArray(classRecord?.sectionIds)
    ? (classRecord.sectionIds as string[])
    : [];
  return {
    ...sections,
    items: classId
      ? sections.items.filter((item) => linked.includes(item.id))
      : sections.items,
  };
}
export function useSessions(activeOnly = true, source: DataSource = "admin") {
  return useMasterData("sessions", activeOnly, source);
}
export function useSubjects(activeOnly = true, source: DataSource = "admin") {
  return useMasterData("subjects", activeOnly, source);
}
export function useCurrentSession(source: DataSource = "admin") {
  const sessions = useSessions(true, source);
  return {
    ...sessions,
    item: sessions.items.find((item) => item.isCurrent) || null,
  };
}
